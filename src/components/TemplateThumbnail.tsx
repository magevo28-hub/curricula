import type { CSSProperties } from "react";
import { darken, lighten } from "@/lib/colors";
import type { TemplateLayout } from "@/lib/templates";

type Props = {
  layout: TemplateLayout;
  accent: string;
  selected?: boolean;
};

/**
 * Mini CSS layout preview that mirrors each PDF plantilla structure.
 * Uses the live accent so the picker reflects the user's color choice.
 */
export function TemplateThumbnail({ layout, accent, selected }: Props) {
  const deep = darken(accent, 0.32);
  const tint = lighten(accent, 0.78);
  const pale = lighten(accent, 0.9);

  const vars = {
    "--thumb-accent": accent,
    "--thumb-deep": deep,
    "--thumb-tint": tint,
    "--thumb-pale": pale,
  } as CSSProperties;

  return (
    <span
      className={`template-thumb layout-${layout}${selected ? " is-selected" : ""}`}
      style={vars}
      aria-hidden
    >
      {layout === "sidebar-header" ? <SidebarHeaderThumb /> : null}
      {layout === "sidebar-plain" ? <SidebarPlainThumb /> : null}
      {layout === "minimal-header" ? <MinimalHeaderThumb /> : null}
      {layout === "bars" ? <BarsThumb /> : null}
      {layout === "rose-tint" ? <RoseTintThumb /> : null}
      {layout === "mono-split" ? <MonoSplitThumb /> : null}
      {layout === "portrait-timeline" ? <PortraitTimelineThumb /> : null}
      {layout === "cutout-header" ? <CutoutHeaderThumb /> : null}
    </span>
  );
}

function Lines({ n = 3, wide }: { n?: number; wide?: boolean }) {
  return (
    <span className={`thumb-lines${wide ? " wide" : ""}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="thumb-line" />
      ))}
    </span>
  );
}

function SidebarHeaderThumb() {
  return (
    <span className="thumb-page row">
      <span className="thumb-side solid">
        <span className="thumb-avatar circle light" />
        <Lines n={2} />
        <Lines n={3} />
      </span>
      <span className="thumb-main">
        <span className="thumb-banner deep" />
        <span className="thumb-pad">
          <Lines n={2} wide />
          <span className="thumb-timeline">
            <span className="thumb-rail" />
            <Lines n={3} wide />
          </span>
        </span>
      </span>
    </span>
  );
}

function SidebarPlainThumb() {
  return (
    <span className="thumb-page row">
      <span className="thumb-side solid">
        <span className="thumb-avatar circle light" />
        <Lines n={4} />
      </span>
      <span className="thumb-main pad">
        <span className="thumb-name-block">
          <span className="thumb-line short muted" />
          <span className="thumb-line name" />
        </span>
        <Lines n={2} />
        <span className="thumb-rule" />
        <Lines n={4} wide />
      </span>
    </span>
  );
}

function MinimalHeaderThumb() {
  return (
    <span className="thumb-page col">
      <span className="thumb-topband pale">
        <span className="thumb-avatar rect" />
        <span className="thumb-name-block grow">
          <span className="thumb-line name" />
          <span className="thumb-line short muted" />
        </span>
      </span>
      <span className="thumb-split pad">
        <span className="thumb-col narrow">
          <Lines n={3} />
          <Lines n={2} />
        </span>
        <span className="thumb-vline" />
        <span className="thumb-col grow">
          <Lines n={5} wide />
        </span>
      </span>
    </span>
  );
}

function BarsThumb() {
  return (
    <span className="thumb-page col pad">
      <span className="thumb-header-row">
        <span className="thumb-name-block grow">
          <span className="thumb-line name accent" />
          <span className="thumb-line short muted" />
        </span>
        <span className="thumb-avatar circle sm" />
      </span>
      <span className="thumb-bar" />
      <Lines n={2} wide />
      <span className="thumb-bar" />
      <Lines n={3} wide />
      <span className="thumb-bar" />
      <Lines n={2} wide />
    </span>
  );
}

function RoseTintThumb() {
  return (
    <span className="thumb-page row">
      <span className="thumb-side solid">
        <span className="thumb-avatar circle ring" />
        <span className="thumb-mini-bar tint" />
        <Lines n={2} />
        <span className="thumb-mini-bar tint" />
        <Lines n={3} />
      </span>
      <span className="thumb-main">
        <span className="thumb-banner tint" />
        <span className="thumb-pad">
          <span className="thumb-timeline">
            <span className="thumb-rail accent" />
            <Lines n={4} wide />
          </span>
        </span>
      </span>
    </span>
  );
}

function MonoSplitThumb() {
  return (
    <span className="thumb-page col pad">
      <span className="thumb-header-row">
        <span className="thumb-name-block grow">
          <span className="thumb-line name" />
          <span className="thumb-line short accent" />
        </span>
        <span className="thumb-contact-stack">
          <span className="thumb-line short muted" />
          <span className="thumb-line short muted" />
        </span>
      </span>
      <span className="thumb-rule accent thick" />
      <Lines n={2} wide />
      <span className="thumb-split">
        <span className="thumb-col narrow">
          <Lines n={3} />
          <Lines n={2} />
        </span>
        <span className="thumb-vline accent" />
        <span className="thumb-col grow">
          <Lines n={5} wide />
        </span>
      </span>
    </span>
  );
}

function PortraitTimelineThumb() {
  return (
    <span className="thumb-page col pad">
      <span className="thumb-name-block">
        <span className="thumb-line short accent" />
        <span className="thumb-line name" />
        <span className="thumb-line name" />
      </span>
      <span className="thumb-header-row portrait">
        <span className="thumb-avatar circle bordered" />
        <span className="thumb-contact-stack grow">
          <span className="thumb-line short muted" />
          <span className="thumb-line short muted" />
        </span>
      </span>
      <span className="thumb-timeline padded">
        <span className="thumb-rail thick accent" />
        <span className="thumb-section-stack">
          <span className="thumb-section-dot" />
          <Lines n={2} wide />
          <span className="thumb-section-dot" />
          <Lines n={3} wide />
          <span className="thumb-section-dot" />
          <Lines n={2} wide />
        </span>
      </span>
    </span>
  );
}

function CutoutHeaderThumb() {
  return (
    <span className="thumb-page col">
      <span className="thumb-cutout-header">
        <span className="thumb-avatar cutout" />
        <span className="thumb-name-block grow center">
          <span className="thumb-line name light" />
          <span className="thumb-line short accent" />
          <span className="thumb-line short muted light" />
        </span>
      </span>
      <span className="thumb-split pad">
        <span className="thumb-col narrow pale">
          <span className="thumb-mini-bar accent" />
          <span className="thumb-mini-bar accent short" />
          <span className="thumb-mini-bar accent" />
          <Lines n={2} />
        </span>
        <span className="thumb-col grow">
          <Lines n={2} wide />
          <Lines n={3} wide />
        </span>
      </span>
    </span>
  );
}
