import type { Profile } from "@/data/types";
import { MicrosoftIcon } from "./icons";
import { SocialLinks } from "./SocialLinks";
import "@/styles/workspace.css";

export function Header({ profile }: { profile: Profile }) {
  const { name, title, company, team, bio, avatar, socials } = profile;

  return (
    <header id="profile" className="workspace scroll-mt-20">
      <div className="workspace-profile">
        <div className="flex items-center gap-4">
          <div className="relative size-14 shrink-0 sm:size-16">
            <img
              src={avatar}
              alt={name}
              width={96}
              height={96}
              className="size-full rounded-full object-cover ring-1 ring-hairline"
            />
            <span className="absolute right-0 bottom-0.5 size-3 rounded-full bg-live ring-[3px] ring-canvas" />
          </div>
          <div>
            <p className="text-[13px] font-medium sm:text-sm">{title}</p>
            <p className="mt-1 flex items-center gap-2 text-xs text-ink-muted sm:text-[13px]">
              <MicrosoftIcon className="size-3 shrink-0" />
              <span>
                {company} · {team}
              </span>
            </p>
          </div>
        </div>
        <h1 className="mt-6 font-sans text-[clamp(26px,4.2vw,46px)] leading-[1.1] font-semibold tracking-[-0.055em] text-ink-bright">
          {name}
        </h1>
        <p className="mt-4 mb-5 max-w-[54ch] font-sans text-[15px] leading-[1.7] tracking-[-0.012em] text-pretty text-ink-soft lg:text-[16.5px]">
          {bio}
        </p>
        <SocialLinks links={socials} />
      </div>

      <div className="desk" data-name={name} data-status={profile.deskStatus}>
        <div className="desk-stage">
          <img
            src="/workspace.webp"
            alt="Miniature desk with a sunset on the monitor and a red racing car"
            width={1024}
            height={880}
          />
          <canvas
            hidden
            width={1024}
            height={880}
            tabIndex={0}
            aria-label="Miniature workspace. Arrow keys rotate, Home resets, L toggles the lamp, Enter switches the monitor, C spins the car."
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home L Enter C"
          />
          <div className="steam" hidden aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
        <span className="sr-only" role="status" />
      </div>
    </header>
  );
}
