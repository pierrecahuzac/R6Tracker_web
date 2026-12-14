import { useEffect } from "react"; // Ne pas oublier l'import
import { useGameContext } from "../contexts/gameContext.tsx";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/side-choice.scss";
import ReturnButton from "../ui/returnButton.tsx";
import baseURL from "../functions/baseURL.tsx";
import { isApiSuccess, extractData, getErrorMessage } from "../services/apiResponse";

const SideChoice = () => {
  const { round, setRound, player, game, setGame } = useGameContext(); // Ajout de setGame
  const navigate = useNavigate();

  // 1. Refresh automatique au chargement de la page et à chaque montage
  useEffect(() => {
    const fetchLatestGameData = async () => {
      const gameId = localStorage.getItem("gameId") || game.id;
      if (!gameId) return;

      try {
        const response = await axios.get(`${baseURL}/game/${gameId}`, {
          withCredentials: true,
        });
        
        if (isApiSuccess(response.data)) {
          // Utiliser extractData ou accéder directement à response.data.data
          const gameData = extractData<any>(response.data);
          setGame(gameData);
        }
      } catch (error) {
        console.error("Erreur lors du refresh des données de match:", getErrorMessage(error));
      }
    };

    fetchLatestGameData();
  }, [setGame]); // S'exécute à chaque montage et quand setGame change

  // 2. Calcul du score (se basera sur le game mis à jour par le useEffect)
  const wins = game.rounds?.filter((r: any) => r.roundResult === "Victory").length || 0;
  const losses = game.rounds?.filter((r: any) => r.roundResult === "Defeat").length || 0;

  const chooseSide = async (sideChoosen: "ATTACK" | "DEFENSE") => {
    const gameId = localStorage.getItem("gameId") || game.game?.id;

    if (!gameId) {
      console.error("Aucun ID de partie trouvé");
      return;
    }

    try {
      const response = await axios.post(
        `${baseURL}/round/create`,
        {
          sideChoosen,
          playerId: player.id,
          gameId: gameId,
        },
        { withCredentials: true }
      );

      if (isApiSuccess(response.data)) {
        const roundData = extractData<any>(response.data);
        localStorage.setItem("roundId", roundData.id);
        localStorage.setItem("side", sideChoosen);
        if (roundData.roundNumber) {
          localStorage.setItem("roundNumber", String(roundData.roundNumber));
        }
        // Nouveau round : le brouillon du précédent ne s'applique plus
        localStorage.removeItem("roundDraft");

        setRound({
          ...round,
          ...roundData,
          side: sideChoosen,
        });

        navigate("/operator");
      }
    } catch (error) {
      console.error("Erreur lors de la création du round :", getErrorMessage(error));
    }
  };

  // fonction d'absence pour un round complet (déco / plantage)
  const handleMissingRound = async (side: "ATTACK" | "DEFENSE") => {
    const gameId = localStorage.getItem("gameId") || game.game?.id;

    try {
      const response = await axios.post(
        `${baseURL}/round/create`,
        {
          sideChoosen: side,
          playerId: player.id,
          gameId: gameId,
          isAbsent: true, // On envoie un flag pour dire qu'on n'a pas joué
        },
        { withCredentials: true }
      );

      if (isApiSuccess(response.data)) {
        const roundData = extractData<any>(response.data);
        localStorage.setItem("roundId", roundData.id);
        if (roundData.roundNumber) {
          localStorage.setItem("roundNumber", String(roundData.roundNumber));
        }
        // Nouveau round : le brouillon du précédent ne s'applique plus
        localStorage.removeItem("roundDraft");
        // On saute /operator et on va directement au remplissage des stats du round
        navigate("/round");
      }
    } catch (error) {
      console.error("Erreur round absent:", getErrorMessage(error));
    }
  };
  return (
    <>
      <ReturnButton />

      <div className="side-choice">
        <div className="side-choice__scoreboard">
          <div className="score-team blue">
            <span className="score-number">{wins}</span>
            <span className="score-label">MOI</span>
          </div>
          <div className="score-vs">VS</div>
          <div className="score-team orange">
            <span className="score-number">{losses}</span>
            <span className="score-label">ADV</span>
          </div>
        </div>

        <h1 className="side-choice__title">
          Round: {(game.rounds?.length || 0) + 1}
        </h1>

        <p className="side-choice__subtitle">
          Sélectionne ton camp pour ce round
        </p>

        <div className="side-choice__buttons">
          <button
            className="side-choice__button-side side-choice__button-side--attack"
            onClick={() => chooseSide("ATTACK")}
          >
            Attaque
          </button>
          <button
            className="side-choice__button-side side-choice__button-side--defense"
            onClick={() => chooseSide("DEFENSE")}
          >
            Défense
          </button>
          <div className="side-choice__emergency">
            <p>Absent ce round ?</p>
            <div className="emergency-actions">
              <button onClick={() => handleMissingRound("ATTACK")}  className="side-choice__button-side side-choice__button-side--attack">
                Attaque (Absent)
              </button>
              <button onClick={() => handleMissingRound("DEFENSE")}  className="side-choice__button-side side-choice__button-side--attack">
                Défense (Absent)
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SideChoice;
