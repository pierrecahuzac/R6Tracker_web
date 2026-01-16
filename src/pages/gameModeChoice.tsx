import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useGameContext } from "../contexts/gameContext.tsx";
import { useNavigate } from "react-router-dom";
import baseURL from "../functions/baseURL.tsx";
import "../styles/new-game.scss";

const GameModeChoice = () => {
  document.title = "Nouvelle partie";

  const { game, setGame } = useGameContext();
  const navigate = useNavigate();

  // Fetch des modes de jeu
  const fetchGameModes = async (): Promise<{ id: string; name: string }[]> => {
    const response = await axios.get(`${baseURL}/gameMode/getAll`, {
      withCredentials: true,
    });
    return response.data;
  };

  const query = useQuery<{ id: string; name: string }[]>({
    queryKey: ["gameModes"],
    queryFn: fetchGameModes,
  });

  // const onChooseGameMode = async (gameMode: { id: string; name: string }): Promise<void> => {
  //   // 1. Récupérer l'ID de la partie (depuis le contexte ou le localStorage)
  //   const gameId = game.id || localStorage.getItem("gameId");

  //   if (!gameId) {
  //     console.error("Aucun ID de partie trouvé. Impossible de mettre à jour le mode.");
  //     return;
  //   }

  //   try {
  //     // 2. Mise à jour en Base de données
  //     // On envoie directement l'ID du mode ou son nom selon ce qu'attend ton backend
  //     await axios.put(
  //       `${baseURL}/game/update/${gameId}`,
  //       {
  //         gameModeId: gameMode.id, // Généralement on envoie l'ID pour une relation Prisma
  //       },
  //       { withCredentials: true }
  //     );

  //     // 3. Mise à jour du Context global pour refléter le choix immédiatement
  //     setGame({
  //       ...game,
  //       gameMode: gameMode, 
  //     });

  //     // 4. On s'assure que le localStorage est à jour
  //     localStorage.setItem("gameId", gameId);

  //     // 5. Navigation vers le choix de la map
  //     navigate("/maps");
  //   } catch (error) {
  //     console.error("Erreur lors de la mise à jour du mode de jeu :", error);
  //   }
  // };

  const onChooseGameMode = async (gameMode: { id: string; name: string }) => {
    const gameId = game.id || localStorage.getItem("gameId");
  
    try {
      await axios.put(`${baseURL}/game/update/${gameId}`, {
        data: {
          gameMode: gameMode.name, // Le contrôleur utilise 'gameMode' pour connect: { name: ... }
        }
      }, { withCredentials: true });
  
      // Mise à jour locale du contexte
      setGame({ 
        ...game, 
        mode: gameMode // On injecte l'objet pour que la Home le voit
      });
  
      navigate("/maps");
    } catch (error) {
      console.error("Erreur update mode:", error);
    }
  };

  return (
    <div className="game-modes">
      <h1 className="game-modes__title">Choisis le mode de jeu</h1>
      
      {query.isLoading && <p className="loading">Chargement des modes...</p>}
      {query.isError && <p className="error">Erreur de chargement</p>}
      
      <div className="game-modes__list">
        {query.data &&
          query.data.map((mode, index) => (
            <button
              className="button__game-mode"
              key={mode.id}
              onClick={() => onChooseGameMode(mode)}
            >
              {mode.name}
            </button>
          ))}
      </div>
    </div>
  );
};

export default GameModeChoice;