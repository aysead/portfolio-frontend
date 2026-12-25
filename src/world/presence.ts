// Visitors see each other as cats. Browsers talk directly (WebRTC); public Nostr relays
// are only used to find each other, so there is no server of our own to run.
import { joinRoom } from "trystero";

/** x, y, z, heading, moving (0/1) */
export type Pose = [number, number, number, number, number];

export interface PresenceEvents {
  onPose(id: string, pose: Pose): void;
  onMeow(id: string): void;
  onLeave(id: string): void;
}

const isPose = (value: unknown): value is Pose =>
  Array.isArray(value) && value.length === 5 && value.every((n) => Number.isFinite(n) && Math.abs(n) < 100);

export function joinPresence(events: PresenceEvents) {
  // Set only by local tests, so they can use their own relay.
  const relays = import.meta.env.DEV ? (window as { __relays?: string[] }).__relays : undefined;
  const room = joinRoom(
    { appId: "ayseadagci-portfolio", ...(relays && { relayConfig: { urls: relays } }) },
    `dunya:${location.hostname}`,
  );
  const pose = room.makeAction<number[]>("pose");
  const meow = room.makeAction<number>("meow");
  pose.onMessage((data, { peerId }) => { if (isPose(data)) events.onPose(peerId, data); });
  meow.onMessage((_, { peerId }) => events.onMeow(peerId));
  room.onPeerLeave(({ peerId }) => events.onLeave(peerId));

  // A visitor who is offline or behind a strict network simply walks alone.
  const ignore = () => {};
  return {
    sendPose: (data: Pose) => void pose.send(data).catch(ignore),
    sendMeow: () => void meow.send(1).catch(ignore),
    leave: () => void room.leave().catch(ignore),
  };
}
