import axios from "axios";

import { useGameContext } from "../contexts/gameContext.tsx";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import type { OperatorType } from "../type/operator";
import baseURL from "../functions/baseURL.tsx";
import { isApiSuccess, extractData, getErrorMessage } from "../services/apiResponse.ts";
import "../styles/operator.scss";

const Operator = () => {
  const { round, setRound } = useGameContext();
  const navigate = useNavigate();

  const user = {
    preferences: {
      image: false,
      icon: true,
    },
  };

  const fetchOperatorsBySide = async () => {
    let roundSide = round.side;
    if (!roundSide) {
      roundSide = localStorage.getItem("side");
    }
    try {
      const response = await axios.get(
        `${baseURL}/operator/getAllOperatorsBySide/${roundSide}`,
        {
          withCredentials: true,
        }
      );
      
      if (isApiSuccess(response.data)) {
        const data = extractData<OperatorType[]>(response.data);
        if (Array.isArray(data)) {
          return data;
        } else {
          throw new Error("Format de données invalide reçu de l'API.");
        }
      } else {
        throw new Error(response.data.message || "Erreur API");
      }
    } catch (error) {
      console.error("Erreur de récupération des agents:", getErrorMessage(error));
      throw error;
    }
  };

  const { data: operatorsData, isLoading } = useQuery({
    queryKey: ["operators"],
    queryFn: fetchOperatorsBySide,
  });

  if (isLoading) {
    return (
      <div>
        <p>Chargement des agents...</p>
      </div>
    );
  }
  
  const operatorChoosen = async (operator: OperatorType) => {
    try {
      const roundId = localStorage.getItem("roundId");

      const response = await axios.put(
        `${baseURL}/round/update/${roundId}`,
        {
          round,
          operatorId: operator.id,
        },
        {
          withCredentials: true,
        }
      );

      if (isApiSuccess(response.data)) {
        setRound({
          ...round,
          operatorId: operator.id,
          operator,
        });
        navigate("/round");
      }
    } catch (error) {
      console.error("Erreur lors du choix de l'opérateur:", getErrorMessage(error));
    }
  };

  return (
    <div className="operator">
      <div>
        <h1>Liste des agents ({operatorsData && operatorsData.length})</h1>
      </div>
      <div className="operator__list">
        {operatorsData &&
          operatorsData.map((operator: OperatorType) => {
            return (
              <div onClick={() => operatorChoosen(operator)} key={operator.id}>
                {user.preferences.icon ? (
                  <img
                    className="operator__icon"
                    key={operator.id}
                    src={operator.icon}
                  />
                ) : (
                  <img
                    className="operator__image"
                    key={operator.id}
                    src={operator.image}
                  />
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default Operator;
