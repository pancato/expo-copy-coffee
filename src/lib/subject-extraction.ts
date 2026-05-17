import type { CapturedPhoto, SubjectExtraction } from "@/types/subject";

type RemoteExtractionResponse = {
  outlinePath: string;
  width?: number;
  height?: number;
  objectUri?: string;
};

const SEGMENTATION_ENDPOINT = process.env.EXPO_PUBLIC_SEGMENTATION_ENDPOINT;

export async function extractSubject(photo: CapturedPhoto): Promise<SubjectExtraction> {
  if (SEGMENTATION_ENDPOINT) {
    try {
      const remote = await requestRemoteExtraction(photo);

      if (remote.outlinePath) {
        return {
          outlinePath: remote.outlinePath,
          width: remote.width ?? photo.width,
          height: remote.height ?? photo.height,
          objectUri: remote.objectUri,
          source: "remote",
        };
      }
    } catch (error) {
      console.warn("Subject extraction service failed, using local contour.", error);
    }
  }

  return createLocalExtraction(photo);
}

async function requestRemoteExtraction(photo: CapturedPhoto): Promise<RemoteExtractionResponse> {
  const body = new FormData();
  body.append("width", String(photo.width));
  body.append("height", String(photo.height));
  body.append("image", {
    uri: photo.uri,
    name: "capture.jpg",
    type: "image/jpeg",
  } as unknown as Blob);

  const response = await fetch(SEGMENTATION_ENDPOINT!, {
    method: "POST",
    body,
  });

  if (!response.ok) {
    throw new Error(`Segmentation request failed with ${response.status}`);
  }

  return response.json();
}

function createLocalExtraction(photo: CapturedPhoto): SubjectExtraction {
  return {
    outlinePath: buildOrganicSubjectPath(photo.width, photo.height),
    width: photo.width,
    height: photo.height,
    source: "local",
  };
}

function buildOrganicSubjectPath(width: number, height: number) {
  const cx = width / 2;
  const cy = height * 0.52;
  const rx = width * 0.31;
  const ry = height * 0.3;

  const points = Array.from({ length: 20 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 20 - Math.PI / 2;
    const wobble = 1 + Math.sin(index * 1.7) * 0.08 + Math.cos(index * 2.3) * 0.06;
    return {
      x: cx + Math.cos(angle) * rx * wobble,
      y: cy + Math.sin(angle) * ry * (1 + Math.cos(index * 1.2) * 0.05),
    };
  });

  return points
    .map((point, index) => {
      const next = points[(index + 1) % points.length];
      const command = index === 0 ? `M ${point.x.toFixed(1)} ${point.y.toFixed(1)}` : "";
      const c1x = point.x + (next.x - point.x) * 0.35;
      const c1y = point.y;
      const c2x = point.x + (next.x - point.x) * 0.65;
      const c2y = next.y;
      return `${command} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
    })
    .join(" ")
    .concat(" Z");
}
