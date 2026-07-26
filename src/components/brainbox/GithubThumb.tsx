import { useState } from "react";
import {
  generateRepoBanner,
  useGithubMeta,
  type GithubRepoMeta,
} from "@/lib/github-meta";

// Renders a repository thumbnail with priority:
// 1. Owner avatar   2. OpenGraph image   3. Generated banner (fallback).
export function GithubThumb({
  url,
  size = 44,
  rounded = "rounded-lg",
  meta: metaProp,
}: {
  url: string | undefined | null;
  size?: number;
  rounded?: string;
  meta?: GithubRepoMeta | null;
}) {
  const hook = useGithubMeta(metaProp ? null : url);
  const meta = metaProp ?? hook.data;
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (!meta) {
    return (
      <div
        className={`${rounded} shrink-0 animate-pulse bg-surface-2`}
        style={{ width: size, height: size }}
      />
    );
  }

  const src =
    stage === 0
      ? meta.ownerAvatarUrl
      : stage === 1
        ? meta.ogImageUrl
        : generateRepoBanner(meta.owner, meta.repo, meta.language);

  return (
    <img
      src={src}
      alt={meta.fullName}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setStage((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : 2))}
      className={`${rounded} shrink-0 border border-border bg-surface object-cover`}
      style={{ width: size, height: size }}
    />
  );
}
