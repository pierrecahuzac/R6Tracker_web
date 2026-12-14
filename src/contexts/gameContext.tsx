// import { createContext, useContext, useEffect, useState } from "react";
// import axios from "axios";

// import { fetchUser } from "../functions/playerFunctions";
// import type { PlayerData } from "../type/playerData";
// import type { GameData } from "../type/gameData";
// import type { RoundData } from "../type/roundData";
// import type { ScoreData } from "../type/scoreData";
// import type { GameMode } from "../type/gameMode";
// import type { GameContextType } from "../type/gameContext";
// import baseURL from "../functions/baseURL.tsx";
// const initialPlayer: PlayerData = {
//   id: "",
//   username: "",
//   email: "",
//   isLoggedIn: false,
//   language: "Fr",
//   activeGameId: null,
// };

// const initialRound: RoundData = {
//   id: "",
//   gameId: "",
//   roundNumber: 0,
//   sideId: "",
//   sideName: "",
//   winningSideId: null,
//   operatorId: null,
//   kills: 0,
//   death: false,
//   assists: 0,
//   disconnected: false,
//   points: 0,
//   roundResult: "",
// };

// const initialGame: GameData = {
//   id: "",
//   createdAt: "",
//   date: "",
//   map: null,
//   platformId: null,
//   playerId: "",
//   accountId: "",
//   playerScore: 0,
//   opponentScore: 0,
//   resultId: null,
//   overtime: false,
//   updatedAt: null,
//   gameMode: null,
// };

// const initialScore: ScoreData = {
//   playerScore: 0,
//   opponentScore: 0,
// };

// const initialContextValue: GameContextType = {
//   player: initialPlayer,
//   setPlayer: () => {},
//   game: initialGame,
//   setGame: () => {},
//   mapChosen: "",
//   setMapChosen: () => {},
//   round: initialRound,
//   setRound: () => {},
//   score: initialScore,
//   setScore: () => {},
//   setGameMode: () => {},
//   loading: true,
//   setLoading: () => {},
// };

// const GameContext = createContext<GameContextType>(initialContextValue);

// interface GameProviderProps {
//   children: React.ReactNode;
// }

// export const GameProvider = ({ children }: GameProviderProps) => {
//   const [mapChosen, setMapChosen] = useState("");

//   const [player, setPlayer] = useState<PlayerData>(initialPlayer);
//   const [game, setGame] = useState<GameData>(initialGame);
//   const [round, setRound] = useState<RoundData>(initialRound);
//   const [score, setScore] = useState<ScoreData>(initialScore);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const restoreSession = async () => {
//       setLoading(true);
//       try {
//         const response = await fetchUser();
//         console.log(response);
//         if(!response){

//         }
//         //@ts-ignore
//         setPlayer(response)
//        const activeGameId = localStorage.getItem('activeGameId')
//         try {
//             const response = await axios.get(`${baseURL}/game/${activeGameId}`, {
//               withCredentials: true,
//               headers: {
//                 "Content-Type": "application/json",
//               },
//             });
//             console.log(response);
  
//             setGame(response.data.gameById);
//           } catch (error) {
//             console.log(
//               "Erreur lors du fetch de la partie active (peut être 404 si inactive):",
//               error
//             );
//           }
//       } catch (error) {
//         console.log(error);
//         console.error("Erreur lors de la restauration de la session:", error);
//       } finally {
//         setLoading(false);
//       }
//     };
//     restoreSession();
//   }, []);

//   const setGameMode = (modeName: string) => {
//     setGame((prev) => ({ ...prev, gameMode: modeName as unknown as GameMode }));
//   };

//   const value: GameContextType = {
//     setGameMode,
//     round,
//     setRound,
//     score,
//     setScore,
//     player,
//     setPlayer,
//     game,
//     setGame,
//     loading,
//     setLoading,
//     mapChosen,
//     setMapChosen,
//   };

//   return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
// };

// export const useGameContext = () => {
//   const context = useContext(GameContext);
//   if (!context) {
//     throw new Error(
//       "useGameContext doit être utilisé à l'intérieur d'un GameProvider."
//     );
//   }
//   return context;
// };


import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

import { fetchUser } from "../functions/playerFunctions.tsx";
import type { PlayerData } from "../type/playerData";
import type { GameData } from "../type/gameData";
import type { RoundData } from "../type/roundData";
import type { ScoreData } from "../type/scoreData";
import type { GameMode } from "../type/gameMode";
import type { GameContextType } from "../type/gameContext";
import baseURL from "../functions/baseURL.tsx";
import { isApiSuccess, extractData } from "../services/apiResponse.ts";

const initialPlayer: PlayerData = {
  id: "",
  username: "",
  email: "",
  isLoggedIn: false,
  language: "Fr",
  activeGameId: null,
};

const initialRound: RoundData = {
  id: "",
  gameId: "",
  roundNumber: 0,
  sideId: "",
  sideName: "",
  winningSideId: null,
  operatorId: null,
  kills: 0,
  death: false,
  assists: 0,
  disconnected: false,
  points: 0,
  roundResult: "",
};

const initialGame: GameData = {
  id: "",
  createdAt: "",
  date: "",
  map: null,
  platformId: null,
  playerId: "",
  accountId: "",
  playerScore: 0,
  opponentScore: 0,
  resultId: null,
  overtime: false,
  updatedAt: null,
  gameMode: null,
  rounds: [], 
};

const initialScore: ScoreData = {
  playerScore: 0,
  opponentScore: 0,
};

const initialContextValue: GameContextType = {
  player: initialPlayer,
  setPlayer: () => {},
  game: initialGame,
  setGame: () => {},
  mapChosen: "",
  setMapChosen: () => {},
  round: initialRound,
  setRound: () => {},
  score: initialScore,
  setScore: () => {},
  setGameMode: () => {},
  loading: true,
  setLoading: () => {},
};

export const GameContext = createContext<GameContextType>(initialContextValue);

/**
 * Brouillon local d'un round : stats saisies mais pas encore validées.
 */
interface RoundDraft {
  roundId: string;
  kills?: number;
  assists?: number;
  points?: number;
  death?: boolean;
  disconnected?: boolean;
  roundResult?: string | null;
}

/**
 * Lit le brouillon local (stats saisies mais non validées) pour un round donné.
 * Permet de ne pas perdre la saisie en cours si la page est rechargée.
 */
const readRoundDraft = (roundId: string): RoundDraft | null => {
  try {
    const draft: RoundDraft | null = JSON.parse(localStorage.getItem("roundDraft") || "null");
    if (draft && draft.roundId === roundId) return draft;
  } catch {
    // Brouillon corrompu : on l'ignore silencieusement
  }
  return null;
};

/**
 * Restaure le round en cours (dernier round non terminé) à partir des données
 * de la partie retournées par l'API, en y mergeant le brouillon local.
 * Retourne null s'il n'y a pas de round en cours (et nettoie le storage).
 */
const restoreRoundFromGame = (gameData: GameData): RoundData | null => {
  const rounds = gameData.rounds || [];
  const lastRound = rounds[rounds.length - 1];

  if (!lastRound || lastRound.isFinished) {
    localStorage.removeItem("roundId");
    localStorage.removeItem("roundDraft");
    return null;
  }

  // L'API renvoie la relation `side` ({ name, label }) et non `sideName`
  const sideInfo = lastRound.side;
  const sideName =
    typeof sideInfo === "object" && sideInfo?.name
      ? sideInfo.name
      : typeof sideInfo === "string"
        ? sideInfo
        : lastRound.sideName || "";

  const restored: RoundData = {
    id: lastRound.id,
    gameId: lastRound.gameId || gameData.id,
    roundNumber: lastRound.roundNumber,
    sideId: lastRound.sideId,
    sideName,
    winningSideId: null,
    operatorId: lastRound.operatorId ?? null,
    kills: lastRound.kills ?? 0,
    death: lastRound.death ?? false,
    assists: lastRound.assists ?? 0,
    disconnected: lastRound.disconnected ?? false,
    points: lastRound.points ?? 0,
    roundResult: lastRound.roundResult ?? "",
    isFinished: false,
    side: sideName || undefined,
  };

  // Merge du brouillon local : les stats saisies mais pas encore validées
  const draft = readRoundDraft(restored.id);
  if (draft) {
    restored.kills = draft.kills ?? restored.kills;
    restored.assists = draft.assists ?? restored.assists;
    restored.points = draft.points ?? restored.points;
    restored.death = draft.death ?? restored.death;
    restored.disconnected = draft.disconnected ?? restored.disconnected;
    restored.roundResult = draft.roundResult ?? restored.roundResult;
  }

  localStorage.setItem("roundId", restored.id);
  localStorage.setItem("roundNumber", String(restored.roundNumber));

  return restored;
};

interface GameProviderProps {
  children: React.ReactNode;
}

export const GameProvider = ({ children }: GameProviderProps) => {
  const [mapChosen, setMapChosen] = useState("");
  const [player, setPlayer] = useState<PlayerData>(initialPlayer);
  const [game, setGame] = useState<GameData>(initialGame);
  const [round, setRound] = useState<RoundData>(initialRound);
  const [score, setScore] = useState<ScoreData>(initialScore);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      setLoading(true);
      try {
        // 1. Restaurer le profil du joueur
        const userData = await fetchUser();
        if (userData) {
          //@ts-ignore
          setPlayer(userData);

          // 2. Vérifier s'il y a une partie en cours via gameId
          const savedGameId = localStorage.getItem('gameId');
          
          if (savedGameId) {
            try {
              const response = await axios.get(`${baseURL}/game/${savedGameId}`, {
                withCredentials: true,
                headers: {
                  "Content-Type": "application/json",
                },
              });

              // Utiliser le nouveau format de réponse API
              if (isApiSuccess(response.data)) {
                const gameData = extractData<GameData>(response.data);
                if (gameData) {
                  setGame(gameData);

                  // Restaurer le round en cours (dernier round non terminé)
                  // pour que le rechargement ne fasse pas perdre la progression
                  const roundToRestore = restoreRoundFromGame(gameData);
                  if (roundToRestore) {
                    setRound(roundToRestore);
                  }
                }
              }
            } catch (err) {
              console.log("Partie introuvable en DB, on nettoie le storage");
              localStorage.removeItem('gameId');
              localStorage.removeItem('roundId');
              localStorage.removeItem('roundDraft');
            }
          }
        }
      } catch (error) {
        console.error("Erreur lors de la restauration de la session:", error);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const setGameMode = (modeName: string) => {
    setGame((prev) => ({ ...prev, gameMode: modeName as unknown as GameMode }));
  };

  const value: GameContextType = {
    setGameMode,
    round,
    setRound,
    score,
    setScore,
    player,
    setPlayer,
    game,
    setGame,
    loading,
    setLoading,
    mapChosen,
    setMapChosen,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGameContext = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error(
      "useGameContext doit être utilisé à l'intérieur d'un GameProvider."
    );
  }
  return context;
};