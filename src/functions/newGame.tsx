import axios from "axios";
import { type NavigateFunction } from "react-router";
import baseURL from "./baseURL";
import { isApiSuccess, getErrorMessage, extractData } from "../services/apiResponse";

export const createNewGame = async (
  player: { id: string },
  setGame: any,
  navigate: NavigateFunction
) => {
  try {
    const response = await axios.post(
      `${baseURL}/game/create`,
      {
        playerId: player.id,
      },
      {
        withCredentials: true,
      }
    );

    if (isApiSuccess(response.data)) {
      const gameData = extractData<any>(response.data);
      
      localStorage.setItem("gameId", gameData.game.id);
      localStorage.setItem("activeGameId", gameData.game.id);
      localStorage.setItem("playerId", gameData.updateActiveGamePlayer.id);
      
      setGame(gameData);
      navigate("./game-mode-choice");
    }
  } catch (error) {
    console.error("Erreur création partie:", getErrorMessage(error));
  }
};
