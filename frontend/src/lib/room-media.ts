const ROOM_IMAGE_MAP: Record<string, { src: string; alt: string }> = {
  R01: {
    src: "/rooms/r01.jpg",
    alt: "Interior Lab Komputasi Awan Gedung TULT Lt. 6",
  },
  R02: {
    src: "/rooms/r02.jpg",
    alt: "Interior Ruang Seminar A Gedung Tokong Nanas Lt. 2",
  },
  R03: {
    src: "/rooms/r03.jpg",
    alt: "Interior Ruang Diskusi 3 Gedung Cacuk Sudarijanto Lt. 1",
  },
  R04: {
    src: "/campus-hero.jpg",
    alt: "Aula dan Atrium Kampus Gedung Manterawu Telkom University",
  },
}

const FALLBACK_IMAGES = [
  "/rooms/r01.jpg",
  "/rooms/r02.jpg",
  "/rooms/r03.jpg",
  "/campus-hero.jpg",
]

export function getRoomMedia(
  roomId: string,
  roomName?: string
): { src: string; alt: string } {
  if (ROOM_IMAGE_MAP[roomId]) {
    return ROOM_IMAGE_MAP[roomId]
  }
  const numeric = Number.parseInt(roomId.replace(/\D/g, ""), 10) || 1
  const src = FALLBACK_IMAGES[(numeric - 1) % FALLBACK_IMAGES.length]
  return {
    src,
    alt: roomName ? `Foto interior ${roomName}` : `Foto ruangan ${roomId}`,
  }
}
