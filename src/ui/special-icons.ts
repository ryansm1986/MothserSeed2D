import motherSlashUrl from "../../assets/ui/ability_icons/extracted/r1c2-leaf-whirl.png?url";
import rootbreakerCleaveUrl from "../../assets/ui/ability_icons/warrior_fresh_skills/rootbreaker_cleave.png?url";
import thornwallCounterUrl from "../../assets/ui/ability_icons/warrior_fresh_skills/thornwall_counter.png?url";
import motherloadBreakerUrl from "../../assets/ui/ability_icons/warrior_fresh_skills/motherload_breaker.png?url";

const specialIconUrls: Record<string, string> = {
  motherslash: motherSlashUrl,
  motherspin: motherSlashUrl,
  "rootbreaker-cleave": rootbreakerCleaveUrl,
  "thornwall-counter": thornwallCounterUrl,
  "motherload-breaker": motherloadBreakerUrl,
};

export function specialIconUrl(specialId: string) {
  return specialIconUrls[specialId] ?? null;
}
