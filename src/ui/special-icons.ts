import motherSlashUrl from "../../assets/ui/ability_icons/extracted/r1c2-leaf-whirl.png?url";

const specialIconUrls: Record<string, string> = {
  motherslash: motherSlashUrl,
};

export function specialIconUrl(specialId: string) {
  return specialIconUrls[specialId] ?? null;
}
