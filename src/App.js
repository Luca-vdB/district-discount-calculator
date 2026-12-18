import React, { useEffect, useState } from "react";
import './App.css';

const MAX_FAVOR_PLAYERS = 6;
const MAX_RESOLUTIONS = 6;

function getVotesAffordable(favor) {
  return Math.floor(0.5 + Math.sqrt(0.25 + favor / 5));
}

function getFavorCostForVotes(votes) {
  return 5 * votes * (votes - 1);
}

function getOptimalFavorForResolution(numPlayers, totalFavor) {
  const favorPerPlayer = Array(numPlayers).fill(0);
  const votesPerPlayer = Array(numPlayers).fill(1);
  let remainingFavor = totalFavor;
  const maxVotes = getVotesAffordable(totalFavor / numPlayers);

  for (let voteCount = 2; voteCount < maxVotes + 2; voteCount += 1) {
    const currentPrice = (voteCount - 1) * 10;

    for (let player = 0; player < numPlayers; player += 1) {
      if (remainingFavor < currentPrice) {
        return { favorPerPlayer, votesPerPlayer, remainingFavor };
      }

      favorPerPlayer[player] += currentPrice;
      votesPerPlayer[player] += 1;
      remainingFavor -= currentPrice;
    }
  }

  return { favorPerPlayer, votesPerPlayer, remainingFavor };
}

function getOptimalFavorPerPlayer(numPlayers, totalFavor) {
  const totalFavorPerPlayer = Array(numPlayers).fill(0);
  const votesPerResolution = [];
  let remainingFavor = totalFavor;

  for (let resolution = 0; resolution < MAX_RESOLUTIONS; resolution += 1) {
    const allocation = getOptimalFavorForResolution(numPlayers, remainingFavor);
    votesPerResolution.push(allocation.votesPerPlayer);
    allocation.favorPerPlayer.forEach((favor, player) => {
      totalFavorPerPlayer[player] += favor;
    });
    remainingFavor = allocation.remainingFavor;
  }

  return { favorPerPlayer: totalFavorPerPlayer, votesPerResolution };
}

function FavorTeam({ teamNumber }) {
  const [favorPlayers, setFavorPlayers] = useState(["", ""]);
  const totalFavor = favorPlayers.reduce((total, favor) => total + Number(favor || 0), 0);
  const { favorPerPlayer: optimalFavorPerPlayer, votesPerResolution } =
    getOptimalFavorPerPlayer(favorPlayers.length, totalFavor);
  const currentVotesPerPlayer = favorPlayers.map((favor) =>
    getOptimalFavorPerPlayer(1, Number(favor || 0)).votesPerResolution.map(
      (votes) => votes[0]
    )
  );

  return (
    <section aria-label={`Team ${teamNumber}`} className="favor-team">
      <h2>Team {teamNumber}</h2>
      <center>
        <table>
          <thead>
            <tr>
              <th scope="col"></th>
              <th scope="col">Diplomatic Favor</th>
              <th scope="col">Current Votes</th>
              <th scope="col">Optimal</th>
              <th scope="col">Max Votes</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            {favorPlayers.map((favor, index) => (
              <tr key={index}>
                <th scope="row">
                  <label htmlFor={`favor-player-${teamNumber}-${index + 1}`}>
                    Player {index + 1}
                  </label>
                </th>
                <td>
                  <input
                    id={`favor-player-${teamNumber}-${index + 1}`}
                    className="favor-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4}
                    value={favor}
                    onChange={(event) => {
                      const enteredValue = event.target.value;
                      const value = /^\d{0,4}$/.test(enteredValue) ? enteredValue : favor;
                      setFavorPlayers((players) =>
                        players.map((player, playerIndex) =>
                          playerIndex === index ? value : player
                        )
                      );
                    }}
                  />
                </td>
                <td>
                  <output aria-label={`Current Votes for Team ${teamNumber} Player ${index + 1}`}>
                    R1: {currentVotesPerPlayer[index][0]}, R2: {currentVotesPerPlayer[index][1]}, R3: {currentVotesPerPlayer[index][2]}
                  </output>
                </td>
                <td>
                  <output aria-label={`Optimal Favor for Team ${teamNumber} Player ${index + 1}`}>
                    {optimalFavorPerPlayer[index]}
                  </output>
                </td>
                <td>
                  <output
                    aria-label={`Max Votes for Team ${teamNumber} Player ${index + 1}`}
                  >
                    R1: {votesPerResolution[0][index]}, R2: {votesPerResolution[1][index]}, R3: {votesPerResolution[2][index]}
                  </output>
                </td>
                <td>
                  <button
                    type="button"
                    aria-label={`Remove Team ${teamNumber} Player ${index + 1}`}
                    disabled={favorPlayers.length <= 2}
                    onClick={() => {
                      setFavorPlayers((players) =>
                        players.filter((_, playerIndex) => playerIndex !== index)
                      );
                    }}
                  >
                    x
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          aria-label={`Add player to Team ${teamNumber}`}
          disabled={favorPlayers.length >= MAX_FAVOR_PLAYERS}
          onClick={() => {
            setFavorPlayers((players) =>
              players.length < MAX_FAVOR_PLAYERS ? [...players, ""] : players
            );
          }}
        >
          Add player
        </button>
      </center>
    </section>
  );
}

function App() {
  const districts = [
    "Holy Site",
    "Campus",
    "Encampment",
    "Harbor",
    "Aerodrome",
    "Commercial Hub",
    "Entertainment Complex",
    "Theater Square",
    "Industrial Zone",
    "Government Plaza",
    "Water Park",
    "Preserve",
    "Diplomatic Quarter",
  ];
  const govPlazaIndex = 9;
  const diploQuarterIndex = 12;

  const icons = districts.map(district => {
    const iconName = district.replace(/\s+/g, "_") + "_(Civ6).webp";
    return `${process.env.PUBLIC_URL}/icons/${iconName}`;
  });

  const [unlockedDistricts, setIsUnlocked] = useState(
    Array(districts.length).fill(false)
  );

  const [placedDistricts, setPlacedDistricts] = useState(
    Array(districts.length).fill(0)
  );
  const [completedDistricts, setCompletedDistricts] = useState(
    Array(districts.length).fill(0)
  );
  const [isDiscounted, setDiscountStatus] = useState(
    Array(districts.length).fill(false)
  );

  const [totalDistrictsUnlocked, setTotalDistrictsUnlocked] = useState(0);
  const [totalDistrictsCompleted, setTotalDistrictsCompleted] = useState(0);
  const [currentPage, setCurrentPage] = useState("districtDiscount");


  useEffect(() => {
    const A = unlockedDistricts.filter(Boolean).length; //Number of unlocked districts
    const B = completedDistricts.reduce((accumulator, currentValue) => accumulator + currentValue, 0); //number of completed districts
    
    const cond1 = B >= A;
    const updatedDiscountStatus = placedDistricts.map((C, index) => {
      const condition2 = C < B / A;
      return cond1 && condition2 && unlockedDistricts[index];
    });
    setDiscountStatus(updatedDiscountStatus);
  },[unlockedDistricts, placedDistricts, completedDistricts]);

  useEffect(() => {
    setTotalDistrictsUnlocked(unlockedDistricts.filter(Boolean).length)
  },[unlockedDistricts]);

  useEffect(() => {
    setTotalDistrictsCompleted(completedDistricts.reduce((accumulator, currentValue) => accumulator + currentValue, 0));
  },[completedDistricts]);



  const handleUnlockChange = (index) => {
    const updatedUnlockedDistricts = [...unlockedDistricts];
    updatedUnlockedDistricts[index] = !updatedUnlockedDistricts[index];
    setIsUnlocked(updatedUnlockedDistricts);

    if (!updatedUnlockedDistricts[index]){
      const updatePlacedDistricts = [...placedDistricts];
      updatePlacedDistricts[index] = 0;
      setPlacedDistricts(updatePlacedDistricts)

      const updatedCompleteDistricts = [...completedDistricts];
      updatedCompleteDistricts[index] = 0;
      setCompletedDistricts(updatedCompleteDistricts)
    }
  };

  const incrementPlacedDistricts = (index) => {
    if (!unlockedDistricts[index]) {
      handleUnlockChange(index);
    }
    const updatePlacedDistricts = [...placedDistricts];

    if ((index == govPlazaIndex || index == diploQuarterIndex) && updatePlacedDistricts[index] == 1) {
      return;
    }

    updatePlacedDistricts[index] += 1;
    setPlacedDistricts(updatePlacedDistricts);
    
  };

  const decrementPlacedDistricts = (index) => {
    if (placedDistricts[index] > 0) {
      const updatePlacedDistricts = [...placedDistricts];
      updatePlacedDistricts[index] -= 1;

      const updatedCompleteDistricts = [...completedDistricts];
      if (updatedCompleteDistricts[index] > updatePlacedDistricts[index]){
        updatedCompleteDistricts[index] -= 1;
        setCompletedDistricts(updatedCompleteDistricts);
      }
      setPlacedDistricts(updatePlacedDistricts)
    }
    
  };

  const incrementCompletedDistricts = (index) => {
    if (!unlockedDistricts[index]) {
      handleUnlockChange(index);
    }
    const updatedCompleteDistricts = [...completedDistricts];

    if ((index == govPlazaIndex || index == diploQuarterIndex) && updatedCompleteDistricts[index] == 1) {
      return; 
    }

    updatedCompleteDistricts[index] += 1;

    if (updatedCompleteDistricts[index] > placedDistricts[index]){
      const updatePlacedDistricts = [...placedDistricts];
      updatePlacedDistricts[index] += 1;
      setPlacedDistricts(updatePlacedDistricts);
    }
    setCompletedDistricts(updatedCompleteDistricts);
  };

  const decrementCompletedDistricts = (index) => {
    const updatedCompleteDistricts = [...completedDistricts];
    if (completedDistricts[index] > 0) {
      updatedCompleteDistricts[index] -= 1;
      setCompletedDistricts(updatedCompleteDistricts);
    }
  };

  useEffect(() => {
    document.body.style.zoom = "120%";
  }, []);

  return (
    <main>
      <nav className="calculator-navigation" aria-label="Calculator navigation">
        {currentPage === "districtDiscount" ? (
          <button onClick={() => setCurrentPage("diplomaticFavor")}>
            Diplomatic Favor Calculator
          </button>
        ) : (
          <button onClick={() => setCurrentPage("districtDiscount")}>
            District Discount Calculator
          </button>
        )}
      </nav>
      {currentPage === "diplomaticFavor" ? (
        <div className="favor-page-layout">
          <div className="favor-team-list">
            <FavorTeam teamNumber={1} />
            <FavorTeam teamNumber={2} />
          </div>
          <aside className="favor-cost-reference" aria-label="Vote cost reference">
            <table>
              <thead>
                <tr>
                  <th scope="col">Votes</th>
                  <th scope="col">Diplomatic favor</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 10 }, (_, index) => {
                  const votes = index + 1;
                  return (
                    <tr key={votes}>
                      <td>{votes}</td>
                      <td>{getFavorCostForVotes(votes)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </aside>
        </div>
      ) : (
        <>
          <center>
            <table>
              <thead>
                <tr>
                  <th>District</th>
                  <th>Unlocked</th>
                  <th> Placed</th>
                  <th> Completed</th>
                  <th> Discounted</th>
                </tr>
              </thead>
              <tbody>
                {districts.map((district, index) => (
                  <tr key={index}>
                    <td>
                      <img
                        src={icons[index]}
                        width="32"
                        height="32"
                      />
                      {district}
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={unlockedDistricts[index]}
                        onChange={() => handleUnlockChange(index)}
                        style={{ width: "20px", height: "20px" }}
                      />
                    </td>
                    <td>
                      <button onClick={() => decrementPlacedDistricts(index)}> &lt; </button>
                      <input
                        value={placedDistricts[index]}
                        readOnly
                        style={{ width: "40px", textAlign: "center" }}
                      />
                      <button onClick={() => incrementPlacedDistricts(index)}> &gt; </button>
                    </td>
                    <td>
                      <button onClick={() => decrementCompletedDistricts(index)}> &lt; </button>
                      <input
                        value={completedDistricts[index]}
                        readOnly
                        style={{ width: "40px", textAlign: "center" }}
                      />
                      <button onClick={() => incrementCompletedDistricts(index)}> &gt; </button>
                    </td>
                    <td>{isDiscounted[index] ? "Yes" : "No"}</td>
                  </tr>
                ))}
                {/*Also add a reset button, add formula with current values of A,B*/}
              </tbody>
            </table>
          </center>
        </>
      )}
    </main>
  );
}

export default App;
