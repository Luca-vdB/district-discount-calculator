import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

const getDistrictRow = (district) =>
  screen.getByRole('row', { name: new RegExp(district) });

const getTeam = (teamNumber) =>
  screen.getByRole('region', { name: `Team ${teamNumber}` });

const getTeamPlayerInput = (teamNumber, playerNumber) =>
  within(getTeam(teamNumber)).getByRole('textbox', { name: `Player ${playerNumber}` });

test('renders the district calculator', () => {
  render(<App />);

  expect(screen.getByText('District')).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  expect(getDistrictRow('Holy Site')).toBeInTheDocument();
  expect(getDistrictRow('Diplomatic Quarter')).toBeInTheDocument();
});

test('navigates to the Diplomatic Favor Calculator and back', () => {
  render(<App />);

  const campusRow = within(getDistrictRow('Campus'));
  fireEvent.click(campusRow.getAllByRole('button')[1]);
  fireEvent.click(screen.getByRole('button', { name: 'Diplomatic Favor Calculator' }));

  expect(within(getTeam(1)).getByRole('columnheader', { name: 'Diplomatic Favor' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'District Discount Calculator' }));

  expect(screen.getByText('District')).toBeInTheDocument();
  expect(within(getDistrictRow('Campus')).getAllByRole('textbox')[0]).toHaveValue('1');
});

test('starts with two favor players and supports adding and removing rows', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Diplomatic Favor Calculator' }));

  const teamOne = within(getTeam(1));
  expect(teamOne.getAllByRole('textbox')).toHaveLength(2);
  const playerOneInput = getTeamPlayerInput(1, 1);
  expect(playerOneInput).toHaveAttribute('inputmode', 'numeric');
  expect(playerOneInput).toHaveAttribute('pattern', '[0-9]*');
  expect(playerOneInput).toHaveAttribute('maxlength', '4');
  fireEvent.change(playerOneInput, { target: { value: '42' } });
  expect(playerOneInput).toHaveValue('42');
  fireEvent.change(playerOneInput, { target: { value: '42abc' } });
  expect(playerOneInput).toHaveValue('42');
  fireEvent.change(playerOneInput, { target: { value: '42.5' } });
  expect(playerOneInput).toHaveValue('42');
  fireEvent.change(playerOneInput, { target: { value: '1234' } });
  expect(playerOneInput).toHaveValue('1234');
  fireEvent.change(playerOneInput, { target: { value: '12345' } });
  expect(playerOneInput).toHaveValue('1234');

  fireEvent.click(teamOne.getByRole('button', { name: 'Add player to Team 1' }));
  expect(teamOne.getAllByRole('textbox')).toHaveLength(3);

  fireEvent.click(teamOne.getByRole('button', { name: 'Remove Team 1 Player 2' }));
  expect(teamOne.getAllByRole('textbox')).toHaveLength(2);
  expect(getTeamPlayerInput(1, 1)).toHaveValue('1234');
  expect(getTeamPlayerInput(1, 2)).toBeInTheDocument();
  expect(teamOne.getByRole('button', { name: 'Remove Team 1 Player 1' })).toBeDisabled();
});

test('limits favor players to six and renders the Optimal column', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Diplomatic Favor Calculator' }));

  const teamOne = within(getTeam(1));
  const addPlayerButton = teamOne.getByRole('button', { name: 'Add player to Team 1' });
  expect(teamOne.queryByRole('button', { name: 'Maximize votes' })).not.toBeInTheDocument();
  expect(teamOne.queryByRole('columnheader', { name: 'Player' })).not.toBeInTheDocument();
  expect(teamOne.getByRole('columnheader', { name: 'Current Votes' })).toBeInTheDocument();
  expect(teamOne.getByRole('columnheader', { name: 'Optimal' })).toBeInTheDocument();
  expect(teamOne.getByRole('columnheader', { name: 'Max Votes' })).toBeInTheDocument();
  expect(teamOne.queryByRole('columnheader', { name: 'Remove' })).not.toBeInTheDocument();
  expect(teamOne.getByLabelText('Current Votes for Team 1 Player 1'))
    .toHaveTextContent('R1: 1, R2: 1, R3: 1');
  expect(teamOne.getByLabelText('Optimal Favor for Team 1 Player 1')).toHaveTextContent('0');
  expect(teamOne.getByLabelText('Max Votes for Team 1 Player 1'))
    .toHaveTextContent('R1: 1, R2: 1, R3: 1');

  for (let playerCount = 2; playerCount < 6; playerCount += 1) {
    fireEvent.click(addPlayerButton);
  }

  expect(teamOne.getAllByRole('textbox')).toHaveLength(6);
  expect(teamOne.getAllByLabelText(/Optimal Favor for Team 1 Player/)).toHaveLength(6);
  expect(addPlayerButton).toBeDisabled();

  fireEvent.click(teamOne.getByRole('button', { name: 'Remove Team 1 Player 6' }));
  expect(teamOne.getAllByRole('textbox')).toHaveLength(5);
  expect(addPlayerButton).toBeEnabled();
});

test('keeps player counts and Favor values independent between teams', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Diplomatic Favor Calculator' }));

  const teamOne = within(getTeam(1));
  const teamTwo = within(getTeam(2));
  expect(teamOne.getAllByRole('textbox')).toHaveLength(2);
  expect(teamTwo.getAllByRole('textbox')).toHaveLength(2);

  fireEvent.click(teamOne.getByRole('button', { name: 'Add player to Team 1' }));
  fireEvent.click(teamTwo.getByRole('button', { name: 'Add player to Team 2' }));
  fireEvent.click(teamTwo.getByRole('button', { name: 'Add player to Team 2' }));

  expect(teamOne.getAllByRole('textbox')).toHaveLength(3);
  expect(teamTwo.getAllByRole('textbox')).toHaveLength(4);

  fireEvent.change(getTeamPlayerInput(1, 1), { target: { value: '10' } });
  expect(teamOne.getByLabelText('Current Votes for Team 1 Player 1'))
    .toHaveTextContent('R1: 2, R2: 2, R3: 1');
  expect(teamTwo.getByLabelText('Current Votes for Team 2 Player 1'))
    .toHaveTextContent('R1: 1, R2: 1, R3: 1');
});

test('shows twelve vote costs in the reference table', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Diplomatic Favor Calculator' }));

  const costReference = within(
    screen.getByRole('complementary', { name: 'Vote cost reference' })
  );
  expect(costReference.getAllByRole('row')).toHaveLength(13);
  expect(costReference.getByRole('columnheader', { name: 'Votes' })).toBeInTheDocument();
  expect(costReference.getByRole('columnheader', { name: 'Diplomatic favor' })).toBeInTheDocument();
  expect(costReference.getByRole('row', { name: '1 0' })).toBeInTheDocument();
  expect(costReference.getByRole('row', { name: '2 4' })).toBeInTheDocument();
  expect(costReference.getByRole('row', { name: '3 12' })).toBeInTheDocument();
  expect(costReference.getByRole('row', { name: '10 180' })).toBeInTheDocument();
  expect(costReference.getByRole('row', { name: '11 220' })).toBeInTheDocument();
  expect(costReference.getByRole('row', { name: '12 264' })).toBeInTheDocument();
});

test('distributes favor optimally across six resolutions', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Diplomatic Favor Calculator' }));

  const teamOne = within(getTeam(1));
  fireEvent.change(getTeamPlayerInput(1, 1), {
    target: { value: '10' },
  });
  fireEvent.change(getTeamPlayerInput(1, 2), {
    target: { value: '20' },
  });

  expect(teamOne.getByLabelText('Current Votes for Team 1 Player 1'))
    .toHaveTextContent('R1: 2, R2: 2, R3: 1');
  expect(teamOne.getByLabelText('Current Votes for Team 1 Player 2'))
    .toHaveTextContent('R1: 3, R2: 2, R3: 2');
  expect(teamOne.getByLabelText('Optimal Favor for Team 1 Player 1')).toHaveTextContent('16');
  expect(teamOne.getByLabelText('Optimal Favor for Team 1 Player 2')).toHaveTextContent('12');
  expect(teamOne.getByLabelText('Max Votes for Team 1 Player 1'))
    .toHaveTextContent('R1: 3, R2: 2, R3: 1');
  expect(teamOne.getByLabelText('Max Votes for Team 1 Player 2'))
    .toHaveTextContent('R1: 3, R2: 1, R3: 1');
});

test('placing a district unlocks it and increments its placed count', () => {
  render(<App />);

  const campusRow = within(getDistrictRow('Campus'));
  fireEvent.click(campusRow.getAllByRole('button')[1]);

  expect(campusRow.getByRole('checkbox')).toBeChecked();
  expect(campusRow.getAllByRole('textbox')[0]).toHaveValue('1');
});

test('marks an unlocked district discounted when it is below the average completed count', async () => {
  render(<App />);

  const holySiteRow = within(getDistrictRow('Holy Site'));
  const campusRow = within(getDistrictRow('Campus'));

  fireEvent.click(holySiteRow.getByRole('checkbox'));
  fireEvent.click(campusRow.getByRole('checkbox'));
  fireEvent.click(holySiteRow.getAllByRole('button')[3]);
  fireEvent.click(holySiteRow.getAllByRole('button')[3]);

  expect(holySiteRow.getByText('No')).toBeInTheDocument();
  await waitFor(() => expect(campusRow.getByText('Yes')).toBeInTheDocument());

  fireEvent.click(campusRow.getAllByRole('button')[3]);
  fireEvent.click(campusRow.getAllByRole('button')[3]);

  await waitFor(() => {
    expect(holySiteRow.getByText('No')).toBeInTheDocument();
    expect(campusRow.getByText('No')).toBeInTheDocument();
  });
});
