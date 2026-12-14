export interface RoundData {
    id: string;
    gameId: string;
    roundNumber: number;
    sideId: string;
    sideName: string;
    winningSideId: string | null;
    operatorId: string | null;
    kills: number;
    death: boolean;
    assists: number;
    disconnected: boolean;
    points: number;
    roundResult: string;
    // Champs présents côté API mais absents de l'ancien type
    isFinished?: boolean;
    result?: string;
    side?: string | { id?: string; name: string; label?: string };
    operator?: { id: string; name: string; icon?: string; image?: string } | null;
}