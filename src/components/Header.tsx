import type { Profile } from "@/data/types";
import { MicrosoftIcon } from "./icons";
import { SocialLinks } from "./SocialLinks";

export function Header({ profile }: { profile: Profile }) {
  const { name, title, company, team, bio, avatar, socials } = profile;

  return (
    <header id="profile" className="scroll-mt-20">
      <div className="flex items-center gap-3 min-[370px]:gap-4 sm:gap-6">
        <div className="relative size-15 shrink-0 min-[370px]:size-18 sm:size-24">
          <div className="size-full overflow-hidden rounded-full border border-hairline">
            <img
              src={avatar}
              alt={name}
              width={96}
              height={96}
              className="size-full origin-[46%_29%] scale-[1.95] object-cover"
            />
          </div>
          <span className="absolute right-1 bottom-1 size-2.5 rounded-full bg-live ring-3 ring-canvas sm:right-2 sm:bottom-2 sm:size-3.5 sm:ring-4" />
        </div>
        <div>
          <h1 className="text-[clamp(17px,5.35vw,29px)] leading-tight font-semibold tracking-[-0.065em]">
            {name}
          </h1>
          <p className="mt-1 text-sm sm:text-base">{title}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-soft min-[370px]:text-xs sm:gap-2 sm:text-[13.5px]">
            <MicrosoftIcon className="size-3.5 shrink-0 sm:size-4" />
            <span>
              {company} · {team}
            </span>
          </p>
        </div>
      </div>
      <p className="mt-5 mb-3 max-w-[71ch] text-sm leading-[1.75] tracking-[-0.017em] text-ink-soft sm:mt-6 sm:mb-4 sm:text-[15px] sm:leading-[1.85]">
        {bio}
      </p>
      <SocialLinks links={socials} />
    </header>
  );
}
