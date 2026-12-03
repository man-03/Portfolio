import { getApiBaseUrl } from "@/lib/config";

/** Public file URL for an owned asset (no auth). */
export function publicAssetUrl(userName: string, assetId: number | null | undefined) {
  if (assetId == null) return null;
  return `${getApiBaseUrl()}/api/public/${encodeURIComponent(userName)}/assets/${assetId}`;
}

/** Admin authenticated file path (use with apiRequestBlob). */
export function adminAssetFilePath(userName: string, assetId: number) {
  return `/api/admin/${encodeURIComponent(userName)}/assets/${assetId}/file`;
}

export function adminAssetMetaPath(userName: string, assetId: number) {
  return `/api/admin/${encodeURIComponent(userName)}/assets/${assetId}`;
}
