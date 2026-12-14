import axios from "axios";
import type { Player } from "../type/player";
import type { NavigateFunction } from "react-router-dom";
import baseURL from './baseURL'
import { extractData, getErrorMessage, isApiSuccess } from "../services/apiResponse";

export const logout = async (
  setPlayer: (value: Player) => void,
  navigate: NavigateFunction
) => {
  try {
    const response = await axios.post(
      `${baseURL}/player/logout`,
      {},
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (isApiSuccess(response.data)) {
      setPlayer({
        id: "",
        username: "",
        email: "",
        isLoggedIn: false,
        language: "Fr",
        activeGameId: "",
      });
      navigate("/");
    }
    return;
  } catch (error) {
    console.error("Erreur logout:", getErrorMessage(error));
  }
};

export const fetchUser = async () => {
  try {
    const response = await axios.get(`${baseURL}/auth/me`, {
      withCredentials: true,
    });
    
    
    if (!isApiSuccess(response.data)) {
      return null;
    }

    const playerData = extractData<any>(response.data);
    
    
    if (!playerData) {
      return null;
    }

    const userData = {
      id: playerData.player.id,
      username: playerData.player.username,
      email: playerData.player.email ?? playerData.email ?? "",
      isLoggedIn: true,
      // /auth/me renvoie language dans `player` ; fallback sur "Fr"
      language: playerData.player.language ?? playerData.language ?? "Fr",
      activeGameId: playerData.player.activeGameId ?? playerData.activeGameId ?? "",
    };

    localStorage.setItem("playerId", userData.id);
    localStorage.setItem("username", userData.username);

    return userData;
  } catch (error) {
    console.error("Erreur fetchUser:", getErrorMessage(error));
    return null;
  }
};