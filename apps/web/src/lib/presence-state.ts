import type { Peer, ServerMessage } from '@localdrop/protocol';

export interface PresenceState {
  selfId: string | null;
  peers: Peer[];
}

export const initialPresenceState: PresenceState = { selfId: null, peers: [] };

/** Aplica uma mensagem do servidor ao estado da lista de dispositivos. */
export function applyServerMessage(state: PresenceState, message: ServerMessage): PresenceState {
  switch (message.type) {
    case 'welcome':
      return { selfId: message.selfId, peers: message.peers };
    case 'peer:joined':
      if (state.peers.some((peer) => peer.id === message.peer.id)) return state;
      return { ...state, peers: [...state.peers, message.peer] };
    case 'peer:left':
      return { ...state, peers: state.peers.filter((peer) => peer.id !== message.id) };
    case 'error':
      return state;
  }
}
