import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { cases, type CaseStudy } from "../data/cases";
import { posterSrc, useNearViewport, usePrefersReducedMotion } from "../lib/media";
import { CoverMedia } from "./CoverMedia";
import { InformationArchitecture, InterviewExplorer } from "./InterviewExplorer";
import { MediaLightbox } from "./MediaLightbox";

const sheetSpring = { type: "spring" as const, duration: 0.5, bounce: 0.16 };
const handleSpring = { type: "spring" as const, stiffness: 500, damping: 25 };
const HANDLE_REST =
  "M0 2.5C0 1.11929 1.11929 0 2.5 0H39.5C40.8807 0 42 1.11929 42 2.5C42 3.88071 40.8807 5 39.5 5L21.5 5C21.17 5 20.83 5 20.5 5L2.5 5C1.11929 5 0 3.88071 0 2.5Z";
const HANDLE_ACTIVE =
  "M0 2.78468C0 1.24674 1.24674 0 2.78468 0H39.1971C40.7451 0 42 1.25491 42 2.80291C42 4.09308 41.1193 5.21659 39.8665 5.52472L23.106 9.6468C22.1618 9.87901 21.1763 9.8861 20.2288 9.6675L2.1586 5.49807C0.895065 5.20652 0 4.08142 0 2.78468Z";

const leadSections = [
  { id: "overview", label: "Overview" },
  { id: "background", label: "Background" },
  { id: "problem", label: "Problem" },
];

const tailSections = [{ id: "final-product", label: "Final product" }];

type StudyLayout = {
  editorial?: boolean;
  placeholderMedia?: boolean;
  openTitle?: string;
  liveHref?: string;
  liveLabel?: string;
  railNote?: string;
  facts?: { label: string; value: string }[];
  prototype?: string;
  prototypeEmbed?: string;
  overview?: string;
  tags: string[];
  meta: { label: string; value: string }[];
  backgroundTitle?: string;
  backgroundCards?: { title: string; body: string }[];
  backgroundNote?: string;
  problemTitle: string;
  problemBody: ReactNode;
  northStarLabel?: string;
  northStar: string;
  solutionTitle?: string;
  solutions?: { title: string; body: string; image?: string; sound?: boolean; frame?: string; playback?: boolean }[];
  research?: {
    groups: {
      id: string;
      label: string;
      lead?: boolean;
      board?: boolean;
      slot?: boolean;
      featureLabel?: string;
      limitationLabel?: string;
      title?: string;
      body?: string;
      intro?: string;
      videos?: { title: string; href?: string }[];
      notes?: { index: string; title: string; body: string }[];
      image?: string;
      competitors?: { name: string; cover?: string; logo?: boolean; logoSurface?: "dark"; logoFit?: "word"; body: string; features: string[]; limitations: string[] }[];
    }[];
  };
  finalLabel?: string;
  finalTitle: string;
  finalBody?: ReactNode;
  synthesis?: { title: string; body: string };
  ideation?: {
    title: string;
    body: string[];
    images: { src: string; alt: string; width: number; height: number }[];
  };
};

const layouts: Record<string, StudyLayout> = {
  "padpal-test": {
    editorial: true,
    placeholderMedia: true,
    openTitle: "Roommate Matching Web App",
    liveHref: "https://padpal.onrender.com/",
    liveLabel: "View live product",
    railNote: "Roommate Matching Web App",
    facts: [
      { label: "Timeline", value: "August 2025 – Present" },
      { label: "Team", value: "Roberto Ventura\nHiyab Woldegebriel" },
      { label: "Type", value: "Web Application" },
      { label: "Role", value: "Product Designer\nSoftware Engineer" },
    ],
    overview:
      "Ranks potential roommates by compatibility scores and verifies users by matching a live selfie to their photo ID.",
    tags: ["Responsive Web App", "Live"],
    meta: [
      { label: "My Role", value: "Product Designer" },
      { label: "Timeline", value: "August 2025 – Present" },
      { label: "Roles", value: "Product Designer\nSoftware Engineer" },
      { label: "Team", value: "Roberto Ventura\nHiyab Woldegebriel" },
    ],
    problemTitle: "Finding a compatible roommate can be time-consuming and uncertain.",
    problemBody:
      "People commonly turn to social media and dedicated roommate-matching platforms to find potential roommates. However, social media often lacks effective ways to identify candidates who meet essential living requirements and personal preferences, while inconsistent identity verification across both types of platforms creates uncertainty about who users are interacting with. These limitations can prolong the roommate search process and make it difficult for users to confidently evaluate potential roommates.",
    northStarLabel: "Design challenge",
    northStar:
      "How might we help people efficiently identify compatible roommates while increasing confidence in who they are interacting with?",
    solutionTitle: "Compatibility, verification, and evaluation",
    solutions: [
      {
        title: "Compatibility-Based Matching",
        body: "Users complete a preference survey that establishes essential living requirements and lifestyle preferences. Essential criteria filter out incompatible candidates, while weighted compatibility scores rank the remaining potential roommates based on how closely their preferences align.",
        image: "/padpal-preference-survey.mp4",
        frame: "1920 / 1140",
        playback: true,
      },
      {
        title: "Mandatory Identity Verification",
        body: "Before accessing roommate discovery, users complete an identity verification process that compares a live selfie with a submitted government-issued ID. This requirement helps establish that users are representing their identities accurately before interacting with potential roommates.",
        image: "/padpal-identity-verification.mp4",
        frame: "1804 / 1080",
        playback: true,
      },
      {
        title: "Streamlined Roommate Evaluation",
        body: "Users browse compatible candidates through a swipe-based discovery feed featuring profiles that highlight personal interests and living preferences. Visual feedback and onboarding guidance help users navigate profiles and evaluate potential roommates more efficiently.",
        image: "/padpal-roommate-evaluation.mp4",
        frame: "1804 / 1080",
        playback: true,
      },
    ],
    research: {
      groups: [
        {
          id: "competitive-analysis",
          label: "Competitive analysis",
          lead: true,
          body: "I selected two social platforms, Facebook Groups and Reddit, and two dedicated roommate-search platforms, Roommates.com and SpareRoom, to evaluate how existing services support compatibility assessment and identity verification. These platforms were chosen for their distinct approaches to roommate discovery, ranging from community-based listings to specialized search and matching tools, allowing me to compare how users identify, evaluate, and connect with potential roommates.",
          featureLabel: "Pros",
          limitationLabel: "Cons",
          competitors: [
            {
              name: "Facebook Groups",
              cover: "/competitors/facebook.svg",
              logo: true,
              body: "",
              features: [
                "Community-based discovery: Users can find roommate listings within location-specific housing groups.",
                "Direct communication: Users can contact potential roommates through comments or Messenger.",
              ],
              limitations: [
                "Limited Listing Filters: Facebook Groups often combine property listings and roommate requests within the same feed, requiring users seeking roommates to manually review irrelevant posts to identify suitable candidates.",
                "Limited Identity Assurance: Facebook's account registration relies on email or phone number confirmation, which verifies access to contact information but does not establish whether users are accurately representing their real-world identities.",
              ],
            },
            {
              name: "Roommates.com",
              cover: "/competitors/roommates.png",
              logo: true,
              logoSurface: "dark",
              body: "",
              features: [
                "Roommate-Specific Filtering: Users can narrow their search based on criteria such as location, budget, and living preferences, helping identify potentially compatible roommates.",
                "Compatibility Matching: The platform uses profile information and user preferences to suggest potential roommate matches.",
              ],
              limitations: [
                "Optional Identity Verification: Users can access roommate-matching features without completing identity verification, leaving uncertainty about the identities of potential roommates.",
                "Inconsistent Preference Matching: Users have reported receiving matches that conflict with their stated preferences, requiring additional effort to identify suitable roommates.",
              ],
            },
            {
              name: "SpareRoom",
              cover: "/competitors/spareroom.svg",
              logo: true,
              logoFit: "word",
              body: "",
              features: [
                "Advanced Search Filters: Users can narrow results by location, budget, and lifestyle preferences to identify suitable living arrangements.",
                "Separate Search Categories: Users can browse available rooms and roommate-seeker listings separately, reducing irrelevant results and making searches more focused.",
              ],
              limitations: [
                "Optional Paid Verification: Users can search for roommates and post listings without verifying their identity through government-issued identification, leaving uncertainty about who they are interacting with.",
                "Restricted Communication: Free users face limitations when contacting newly posted listings, potentially delaying communication with prospective roommates.",
              ],
            },
            {
              name: "Reddit",
              cover: "/competitors/reddit.svg",
              logo: true,
              body: "",
              features: [
                "Topic-Based Discovery: Users can find roommate requests and housing listings within subreddits focused on specific locations or topics.",
                "Search & Post Filtering: Users can search by keywords and sort posts to locate relevant housing discussions.",
              ],
              limitations: [
                "Limited Compatibility Filtering: Users cannot systematically filter roommate requests by essential living preferences, requiring them to manually evaluate potential candidates.",
                "Limited Identity Assurance: Reddit's pseudonymous account system allows users to interact without publicly establishing their real-world identities, creating uncertainty when evaluating potential roommates.",
              ],
            },
          ],
        },
      ],
    },
    finalLabel: "Final prototype",
    finalTitle: "PadPal",
    finalBody:
      "The high-fidelity Figma prototype simulates the experience of a returning user logging into PadPal, showcasing how users can discover compatible roommates, explore profiles, and connect with potential matches.",
    prototypeEmbed:
      "https://embed.figma.com/proto/txPVDJMpXtP82WFM3THG9r/PadPal?node-id=89-2&scaling=min-zoom&content-scaling=fixed&page-id=4%3A11&starting-point-node-id=89%3A2&show-proto-sidebar=0&embed-host=share",
    synthesis: {
      title: "Information Architecture",
      body: "I created an in-depth user flow and an information architecture with affinity mapping to explore potential versions of PadPal. This process ensured that the app effectively addressed every stage of the user journey, from onboarding to user interactions, creating a seamless and intuitive experience.",
    },
    ideation: {
      title: "Low-fidelity wireframes",
      body: [
        "I began with low-fidelity wireframes and progressed to high-fidelity designs through multiple iterative cycles, drawing inspiration from successful pairing apps like Bumble, Hinge, and Tinder. Each design decision was purposefully made, grounded in extensive research on user-preferred features with proven effectiveness.",
        "Once the foundation was established, I conducted informal interviews with users of diverse ages and social backgrounds to gather feedback and identify opportunities for improvement. Shown below are a few of the designs I presented to them:",
      ],
      images: [
        {
          src: "/padpal/lofi-1.png",
          alt: "Low-fidelity wireframe of the PadPal marketing message and sign-in screen.",
          width: 375,
          height: 667,
        },
        {
          src: "/padpal/lofi-2.png",
          alt: "Low-fidelity wireframe of the age question in the preference survey.",
          width: 375,
          height: 667,
        },
        {
          src: "/padpal/lofi-3.png",
          alt: "Low-fidelity wireframe of a candidate profile with budget, move-out date, and biography.",
          width: 375,
          height: 667,
        },
        {
          src: "/padpal/lofi-4.png",
          alt: "Low-fidelity wireframe of a match list with placeholder profiles.",
          width: 375,
          height: 667,
        },
      ],
    },
  },
  "tokyo-afterfall": {
    editorial: true,
    openTitle: "Accessibility Features for Visually Impaired Players",
    facts: [
      { label: "Timeline", value: "2 Weeks" },
      { label: "Role", value: "Product Designer" },
      { label: "Type", value: "Personal Project" },
      { label: "Team", value: "Solo" },
    ],
    prototype: "/tokyo-prototype.mp4?v=2",
    overview:
      "Tokyo Afterfall is a handheld game menu concept designed to improve gameplay accessibility for players with visual impairments, including low vision, color vision deficiencies, and astigmatism. The project explores customizable accessibility settings that make essential gameplay information easier to perceive and interpret.",
    tags: ["Accessibility", "2D-Game Concept", "Game Menu"],
    meta: [
      { label: "My Role", value: "Product Designer" },
      { label: "Timeline", value: "2 Weeks" },
      { label: "My Contributions", value: "UI Design · UX Research · Prototyping" },
      { label: "Team", value: "Roberto Ventura" },
    ],
    problemTitle: "Designed for Everyone, Accessible to Some",
    problemBody: (
      <>
        Limited visual accessibility options across Nintendo Switch hardware and games create barriers for players
        with visual impairments. <strong className="font-semibold text-[#1e1a15]">Excessive visual information</strong>,{" "}
        <strong className="font-semibold text-[#1e1a15]">non-scalable interfaces</strong>, and an{" "}
        <strong className="font-semibold text-[#1e1a15]">overreliance on visual cues</strong> make essential gameplay
        information difficult to perceive and interpret.
      </>
    ),
    northStarLabel: "Design challenge",
    northStar:
      "How might we make essential gameplay information easier to perceive for players with low vision, astigmatism, and color vision deficiencies during handheld gaming?",
    solutions: [
      {
        title: "High Contrast Mode Reduces Visual Noise",
        body: "Players can enable High Contrast Mode to reduce visual noise and make gameplay elements easier to distinguish. The feature uses grayscale to mute complex game environments while highlighting characters and enemies with contrasting colors, helping players identify threats and navigate combat encounters.",
        image: "/tokyo-high-contrast.mp4?v=3",
      },
      {
        title: "Scalable HUD Improves Gameplay Readability",
        body: "Players can enlarge their Heads-Up Display (HUD) to make gameplay information easier to read. By increasing the size of health bars, equipped weapon indicators, and collected currency displays, the feature aims to improve legibility for players with low vision and conditions such as presbyopia and astigmatism, helping them monitor their status during gameplay.",
        image: "/tokyo-scalable-hud.mp4?v=3",
      },
      {
        title: "Audio Cues Support Faster Reactions",
        body: "Players can enable audio cues to support faster response times during time-sensitive gameplay events. Paired with a high-visibility visual indicator, these sound-based alerts reduce reliance on visual processing and help players recognize and respond to threats, such as incoming enemy attacks.",
        image: "/tokyo-audio-cues.mp4?v=3",
        sound: true,
      },
    ],
    research: {
      groups: [
        {
          id: "accessibility-audit",
          label: "Accessibility Audit",
          lead: true,
          body: "I conducted an accessibility audit of the Nintendo Switch console and 3 of its top 5 best-selling games to assess the availability and effectiveness of visual accessibility features for players with low vision and color vision deficiencies.",
          competitors: [
            {
              name: "Nintendo Switch",
              cover: "/competitors/switch-cover.png",
              body: "",
              features: ["Display Color Customization", "Screen Zoom"],
              limitations: [
                "Display colors are limited to inverted colors and grayscale, without dedicated colorblind filters.",
                "Screen Zoom requires manual activation, potentially disrupting gameplay.",
                "No system-wide text scaling or HUD customization.",
              ],
            },
            {
              name: "The Legend of Zelda: Breath of the Wild",
              cover: "/competitors/breath-of-the-wild-cover.png",
              body: "",
              features: ["Normal / Pro HUD Modes", "Audio Cues"],
              limitations: [
                "Pro HUD reduces visual clutter by hiding nonessential HUD elements, but does not allow players to resize individual interface elements.",
                "Audio cues support navigation and provide some combat feedback, but are not consistently available.",
                "No additional settings are available to customize visual accessibility.",
              ],
            },
            {
              name: "Super Mario Odyssey",
              cover: "/competitors/mario-odyssey-cover.jpg",
              body: "",
              features: ["Assist Mode"],
              limitations: [
                "Assist Mode provides navigational guidance and reduces gameplay difficulty but does not offer visual interface customization.",
                "No dedicated settings for text scaling, HUD resizing, or color vision deficiencies.",
              ],
            },
            {
              name: "Super Smash Bros. Ultimate",
              cover: "/competitors/smash-bros-cover.jpg",
              body: "",
              features: ["Team Highlight"],
              limitations: [
                "Team Highlight is limited to team-based matches and does not provide consistent character highlighting across all game modes.",
                "No additional visual accessibility features are available.",
              ],
            },
          ],
        },
        {
          id: "secondary-research",
          label: "Secondary research",
          title: "Learning from James Rath's Experience with Visual Accessibility",
          body: "James Rath is a legally blind gamer and accessibility advocate with ocular albinism and nystagmus, affecting his visual clarity and stability. Drawing from his lived experience, he evaluates video game accessibility and has contributed accessibility feedback for The Last of Us Part II and Nintendo Switch hardware. His insights informed Tokyo Afterfall's approach to improving visual accessibility during gameplay.",
          videos: [
            {
              title: "Blind Gamer - What I Can and Can't See",
              href: "https://www.youtube.com/watch?v=Twr9S1KAMuQ",
            },
            {
              title: "How Blind People Play Videos Games",
              href: "https://www.youtube.com/watch?v=PJ1yiHkEL5c&t=908s",
            },
          ],
          notes: [
            {
              index: "01",
              title: "Magnification Requires Gameplay Interruptions",
              body: "James uses the Nintendo Switch's zoom feature to read dialogue in Pokémon, but notes that activating it can require stopping gameplay or opening a menu.",
            },
            {
              index: "02",
              title: "High Contrast Improves Visibility",
              body: "James highlights how Spider-Man Remastered and The Last of Us Part II use high-contrast settings to distinguish characters and essential gameplay elements from their surroundings.",
            },
            {
              index: "03",
              title: "Audio Feedback Supports Navigation",
              body: "James relies on sound to navigate Splatoon 2 and highlights how distinct audio cues in The Last of Us Part II help players locate nearby enemies and items.",
            },
          ],
        },
        {
          id: "user-interviews",
          label: "User interviews",
          board: true,
          title: "Listening to players with different visual needs.",
          body: "I conducted semi-structured interviews with 4 active gamers with visual impairments to understand how their visual needs shape handheld gameplay and where existing accessibility features fall short. I synthesized responses through affinity mapping to identify recurring patterns.",
        },
      ],
    },
    finalTitle: "Final Prototype",
    finalBody: (
      <>
        The final Tokyo Afterfall prototype brings together{" "}
        <strong className="font-semibold text-[#1e1a15]">three accessibility features</strong> to address visual
        barriers in handheld gameplay. <strong className="font-semibold text-[#1e1a15]">High Contrast Mode</strong>{" "}
        improves the visibility of key gameplay elements,{" "}
        <strong className="font-semibold text-[#1e1a15]">Scalable HUD</strong> lets players resize essential
        information, and <strong className="font-semibold text-[#1e1a15]">Audio Cues</strong> provide feedback beyond
        visual indicators. Together, these features give players{" "}
        <strong className="font-semibold text-[#1e1a15]">greater control over how they perceive and interact with gameplay</strong>{", "}
        while preserving the core experience.
      </>
    ),
  },
};

const solutionVideo = /\.(mov|mp4|webm|m4v)(\?.*)?$/i;

function setProgressReveal(bar: HTMLElement, progress: number) {
  const amount = Math.min(1, Math.max(0, progress));
  bar.style.clipPath = `inset(0 ${(1 - amount) * 100}% 0 0)`;
}

function setVideoScrub(bar: HTMLElement, thumb: HTMLElement | null, progress: number) {
  const amount = Math.min(1, Math.max(0, progress));
  setProgressReveal(bar, amount);
  if (thumb) thumb.style.left = `${amount * 100}%`;
}

export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const lastSection = document.getElementById("final-product");
      const end = lastSection
        ? Math.max(0, window.scrollY + lastSection.getBoundingClientRect().top - 32)
        : document.documentElement.scrollHeight - window.innerHeight;
      const progress = end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 1;
      setProgressReveal(bar, progress);
      bar.parentElement?.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]"
      role="progressbar"
      aria-label="Case study progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <div ref={barRef} className="cs-progress-fill h-full w-full bg-[var(--brand)]" style={{ clipPath: "inset(0 100% 0 0)" }} />
    </div>
  );
}

function LoopingClip({
  src,
  alt,
  sound = false,
  active = true,
  playback = false,
  frame,
  playInView = false,
}: {
  src: string;
  alt: string;
  sound?: boolean;
  active?: boolean;
  playback?: boolean;
  frame?: string;
  playInView?: boolean;
}) {
  const [videoRef, near] = useNearViewport<HTMLVideoElement>("480px");
  const reduce = usePrefersReducedMotion();
  const [paused, setPaused] = useState(playInView);
  const [muted, setMuted] = useState(true);
  const [requested, setRequested] = useState(false);
  const [inView, setInView] = useState(!playInView);
  const loadVideo = near && (!reduce || requested);
  const activeRef = useRef(active);
  const inViewRef = useRef(!playInView);
  const userPausedRef = useRef(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const scrubRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  activeRef.current = active;
  inViewRef.current = inView;

  useEffect(() => {
    if (!playInView) return;
    const node = videoRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(Boolean(entry?.isIntersecting));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [playInView, videoRef]);

  useEffect(() => {
    if (reduce) setPaused(true);
  }, [reduce]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPlay = () => setPaused(false);
    const onPause = () => setPaused(true);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    if (!loadVideo) {
      if (video.dataset.src) {
        delete video.dataset.src;
        video.removeAttribute("src");
        video.load();
      }
      return () => {
        video.removeEventListener("play", onPlay);
        video.removeEventListener("pause", onPause);
      };
    }
    video.preload = "auto";
    video.muted = true;
    setMuted(true);
    if (video.dataset.src !== src) {
      video.dataset.src = src;
      video.src = src;
    }
    const play = () => {
      if (!activeRef.current || !inViewRef.current || userPausedRef.current) return;
      void video.play().catch(() => setPaused(true));
    };
    if (!reduce || requested) {
      if (video.readyState >= 2) play();
      else video.addEventListener("loadeddata", play, { once: true });
    }
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("loadeddata", play);
    };
  }, [src, loadVideo, reduce, requested, videoRef]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loadVideo) return;
    if (!active || !inView) {
      video.pause();
      return;
    }
    if (reduce && !requested) return;
    if (userPausedRef.current) return;
    void video.play().catch(() => setPaused(true));
  }, [active, inView, loadVideo, reduce, requested, videoRef]);

  useEffect(() => {
    if (!playback) return;
    const video = videoRef.current;
    const bar = progressRef.current;
    if (!video || !bar) return;
    let frame = 0;
    let running = false;
    const paint = () => {
      if (draggingRef.current) return;
      const duration = video.duration;
      const progress = duration && Number.isFinite(duration) ? Math.min(1, Math.max(0, video.currentTime / duration)) : 0;
      setVideoScrub(bar, thumbRef.current, progress);
      scrubRef.current?.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };
    const loop = () => {
      paint();
      if (running) frame = requestAnimationFrame(loop);
    };
    const onPlay = () => {
      running = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };
    const onPause = () => {
      running = false;
      cancelAnimationFrame(frame);
      paint();
    };
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onPause);
    video.addEventListener("loadedmetadata", paint);
    video.addEventListener("seeked", paint);
    if (video.paused) paint();
    else onPlay();
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onPause);
      video.removeEventListener("loadedmetadata", paint);
      video.removeEventListener("seeked", paint);
    };
  }, [playback, loadVideo, src, videoRef]);

  const togglePlayback = () => {
    if (!loadVideo) {
      setRequested(true);
      setPaused(false);
      userPausedRef.current = false;
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      void video.play();
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  const toggleMuted = () => {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setMuted(next);
  };

  const scrubTo = (clientX: number) => {
    const video = videoRef.current;
    const scrub = scrubRef.current;
    const bar = progressRef.current;
    if (!video || !scrub || !bar) return;
    const duration = video.duration;
    if (!duration || !Number.isFinite(duration)) return;
    const rect = scrub.getBoundingClientRect();
    if (rect.width <= 0) return;
    const progress = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setVideoScrub(bar, thumbRef.current, progress);
    scrub.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    video.currentTime = progress * duration;
  };

  const onScrubDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const duration = videoRef.current?.duration;
    if (!loadVideo && !(duration && Number.isFinite(duration))) {
      setRequested(true);
      return;
    }
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    scrubTo(event.clientX);
  };

  const onScrubMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubTo(event.clientX);
  };

  const onScrubEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubTo(event.clientX);
    draggingRef.current = false;
  };

  const onScrubKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const step = event.shiftKey ? 10 : 5;
    let next = video.currentTime;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next += step;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next -= step;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = video.duration;
    else return;
    event.preventDefault();
    event.stopPropagation();
    video.currentTime = Math.min(video.duration, Math.max(0, next));
  };

  const replay = () => {
    if (!loadVideo) {
      setRequested(true);
      setPaused(false);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    userPausedRef.current = false;
    video.currentTime = 0;
    void video.play().catch(() => setPaused(true));
  };

  return (
    <figure className="cs-clip relative m-0 overflow-hidden rounded-lg">
      <video
        ref={videoRef}
        poster={posterSrc(src)}
        className={frame ? "w-full object-contain" : "aspect-video w-full object-cover"}
        style={frame ? { aspectRatio: frame } : undefined}
        autoPlay={!reduce && !playInView}
        loop
        muted={muted}
        playsInline
        preload="none"
        aria-label={alt}
      />
      {playback ? (
        <div
          ref={scrubRef}
          className="cs-clip-scrub"
          role="slider"
          tabIndex={0}
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-orientation="horizontal"
          onPointerDown={onScrubDown}
          onPointerMove={onScrubMove}
          onPointerUp={onScrubEnd}
          onPointerCancel={onScrubEnd}
          onKeyDown={onScrubKeyDown}
        >
          <span className="cs-clip-scrub-track">
            <span ref={progressRef} className="cs-progress-fill block h-full w-full bg-[#b5b3b1]" style={{ clipPath: "inset(0 100% 0 0)" }} />
          </span>
          <span ref={thumbRef} className="cs-clip-scrub-thumb" />
        </div>
      ) : null}
      <div className="cs-clip-controls" data-open={paused || (sound && !muted) ? "true" : undefined}>
        <button type="button" className="cs-clip-btn" aria-label={paused ? "Play video" : "Pause video"} aria-pressed={paused} onClick={togglePlayback}>
          {paused ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          )}
        </button>
        {playback ? (
          <button type="button" className="cs-clip-btn" aria-label="Replay video" onClick={replay}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4.5 12a7.5 7.5 0 1 0 2.05-5.15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M4 4.75V9.2h4.45" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : null}
        {sound ? (
          <button type="button" className="cs-clip-btn" aria-label={muted ? "Unmute video" : "Mute video"} aria-pressed={!muted} onClick={toggleMuted}>
            {muted ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M3 9.5v5h3.5L12 19.2V4.8L6.5 9.5H3z" />
                <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M16 10l5 5M21 10l-5 5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M3 9.5v5h3.5L12 19.2V4.8L6.5 9.5H3z" />
                <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M16 9.2a4 4 0 0 1 0 5.6M18.6 7a7 7 0 0 1 0 10" />
              </svg>
            )}
          </button>
        ) : null}
      </div>
    </figure>
  );
}

function ExpandableClip({
  src,
  alt,
  sound = false,
  active = true,
  playback = false,
  frame,
  playInView = false,
}: {
  src: string;
  alt: string;
  sound?: boolean;
  active?: boolean;
  playback?: boolean;
  frame?: string;
  playInView?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    hitRef.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      <div ref={triggerRef} className="cs-expand">
        <button
          ref={hitRef}
          type="button"
          className="cs-expand-hit"
          aria-label={`View larger: ${alt}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        />
        <LoopingClip
          src={src}
          alt={alt}
          sound={sound}
          active={active && !open}
          playback={playback}
          frame={frame}
          playInView={playInView}
        />
      </div>
      <MediaLightbox open={open} label={alt} sourceRef={triggerRef} onClose={() => setOpen(false)}>
        <LoopingClip src={src} alt={alt} sound={sound} playback frame={frame} />
      </MediaLightbox>
    </>
  );
}

function AuditPoint({ text }: { text: string }) {
  const split = text.indexOf(": ");
  if (split === -1) return text;
  return (
    <>
      <span className="cs-audit-point">{text.slice(0, split)}</span>
      {text.slice(split)}
    </>
  );
}

function MediaSlot({ label = "Image", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`cs-media-slot${className ? ` ${className}` : ""}`} role="img" aria-label={`${label} placeholder`}>
      <span>{label}</span>
    </div>
  );
}

function SolutionArrow({
  direction,
  label,
  onClick,
}: {
  direction: "previous" | "next";
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border-0 bg-white p-0 text-[#151515] shadow-[0_4px_18px_rgba(21,21,21,0.12)] transition-transform duration-150 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e1a15] ${direction === "previous" ? "-left-[52px]" : "-right-[52px]"}`}
      aria-label={label}
      onClick={onClick}
    >
      <svg className="size-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d={direction === "previous" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </svg>
    </button>
  );
}

function SolutionCarousel({ items }: { items: NonNullable<StudyLayout["solutions"]> }) {
  const [index, setIndex] = useState(0);
  const reduce = usePrefersReducedMotion();
  const count = items.length;
  const item = items[index] ?? items[0];

  const go = (nextIndex: number) => {
    setIndex(Math.min(count - 1, Math.max(0, nextIndex)));
  };

  if (!item) return null;

  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        }
      }}
    >
      <div aria-live="polite" aria-atomic="true">
        <div key={item.title} className="solution-copy">
          <h2 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
            {item.title}
          </h2>
          <p className="mb-10 font-sans text-[17px] leading-[1.65] text-[#404040]">{item.body}</p>
        </div>
      </div>
      <div className="relative">
        <div className="overflow-hidden rounded-xl">
          <div
            className="flex w-full"
            style={{
              transform: `translateX(-${index * 100}%)`,
              transition: reduce ? undefined : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {items.map((slide, slideIndex) => (
              <div
                key={slide.title}
                className="flex w-full shrink-0"
                aria-hidden={slideIndex !== index}
                inert={slideIndex !== index}
              >
                {slide.image ? (
                  solutionVideo.test(slide.image) ? (
                    <ExpandableClip
                      src={slide.image}
                      alt={slide.title}
                      sound={slide.sound}
                      active={slideIndex === index}
                      frame={slide.frame}
                      playback={slide.playback}
                      playInView
                    />
                  ) : (
                    <ExpandableImage src={slide.image} alt={slide.title} className="cs-zoom-flush" />
                  )
                ) : (
                  <MediaSlot label="Image" className="h-full w-full" />
                )}
              </div>
            ))}
          </div>
        </div>
        {count > 1 && index > 0 ? (
          <SolutionArrow direction="previous" label="Previous solution" onClick={() => go(index - 1)} />
        ) : null}
        {count > 1 && index < count - 1 ? (
          <SolutionArrow direction="next" label="Next solution" onClick={() => go(index + 1)} />
        ) : null}
      </div>
      {count > 1 ? (
        <div className="mt-3 flex items-center justify-center" role="group" aria-label="Choose solution">
          {items.map((slide, slideIndex) => (
            <button
              key={slide.title}
              type="button"
              className="grid h-6 w-4 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e1a15]"
              aria-label={`Show solution ${slideIndex + 1}: ${slide.title}`}
              aria-current={slideIndex === index ? "true" : undefined}
              onClick={() => go(slideIndex)}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full transition-colors duration-150 ${slideIndex === index ? "bg-[#151515]" : "bg-[#878787]"}`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ExpandableImage({
  src,
  alt,
  framed = false,
  width = 1024,
  height = 626,
  className = "",
}: {
  src: string;
  alt: string;
  framed?: boolean;
  width?: number;
  height?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`cs-zoom${framed ? " is-framed" : ""}${className ? ` ${className}` : ""}`}
        aria-label={`View larger: ${alt}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <img src={src} alt="" width={width} height={height} decoding="async" />
      </button>
      <MediaLightbox open={open} label={alt} sourceRef={triggerRef} onClose={() => setOpen(false)}>
        <img src={src} alt={alt} width={width} height={height} />
      </MediaLightbox>
    </>
  );
}

function ExpandableWireframes({
  images,
  label,
}: {
  images: { src: string; alt: string; width: number; height: number }[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="cs-wireframes"
        aria-label={`View larger: ${label}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {images.map((image) => (
          <img
            key={image.src}
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            decoding="async"
          />
        ))}
      </button>
      <MediaLightbox open={open} label={label} sourceRef={triggerRef} onClose={() => setOpen(false)}>
        <div className="cs-wireframes">
          {images.map((image) => (
            <img
              key={image.src}
              className="is-crisp"
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
            />
          ))}
        </div>
      </MediaLightbox>
    </>
  );
}

function FactValue({ value }: { value: string }) {
  return (
    <>
      {value.split("\n").map((line, index) => (
        <span key={line}>
          {index > 0 ? <br /> : null}
          {line}
        </span>
      ))}
    </>
  );
}

function splitOverview(text: string) {
  const split = text.indexOf(". ");
  if (split === -1) return [text];
  return [text.slice(0, split + 1), text.slice(split + 2)];
}

function StudyKicker({ children }: { children: ReactNode }) {
  return <p className="ppt-cs-kicker">{children}</p>;
}

function StudyCopy({ children }: { children: ReactNode }) {
  return <div className="ppt-cs-copy">{children}</div>;
}

type PageSection = { id: string; label: string; children?: { id: string; label: string }[] };

export function PadpalTestCaseStudy({
  study,
  open,
  onExitComplete,
}: {
  study: CaseStudy;
  open: boolean;
  onExitComplete: () => void;
}) {
  const layout = layouts[study.id];
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const scrollRef = useRef<HTMLDivElement>(null);
  const grabbingRef = useRef(false);
  const dragFromTop = useRef<{ y: number; fromTop: boolean; tappable: boolean } | null>(null);
  const dragged = useRef(false);
  const [grabbing, setGrabbing] = useState(false);
  const [handleHot, setHandleHot] = useState(false);
  const editorial = Boolean(layout?.editorial);
  const caseStudyLayout = study.id === "padpal-test";
  const pageSections: PageSection[] = caseStudyLayout
    ? [
        { id: "overview", label: "Overview" },
        ...(layout?.solutions?.length ? [{ id: "solution", label: "Solution" }] : []),
        ...(layout?.research ? [{ id: "research", label: "Research" }] : []),
        ...(layout?.synthesis ? [{ id: "synthesis", label: "Synthesis" }] : []),
        ...(layout?.ideation ? [{ id: "ideation", label: "Ideation" }] : []),
        ...tailSections.map((section) => {
          if (section.id === "final-product" && layout?.finalLabel) return { ...section, label: layout.finalLabel };
          return section;
        }),
      ]
    : [
        ...leadSections.filter((section) => section.id !== "background" || layout?.backgroundTitle),
        ...(layout?.solutions?.length ? [{ id: "solution", label: "Solution" }] : []),
        ...(layout?.research ? [{ id: "research", label: "Research" }] : []),
        ...(layout?.synthesis
          ? [
              {
                id: "synthesis",
                label: "Synthesis",
                ...(layout.ideation ? { children: [{ id: "ideation", label: "Ideation" }] } : {}),
              },
            ]
          : []),
        ...tailSections.map((section) => {
          if (section.id === "final-product" && layout?.finalLabel) return { ...section, label: layout.finalLabel };
          return section;
        }),
      ];
  const [active, setActive] = useState(pageSections[0].id);
  const next = cases.filter((item) => item.id !== study.id);
  const visual = layout?.placeholderMedia
    ? ""
    : study.hero ?? (editorial && study.cover ? study.cover : study.image);
  const heroSrc = layout?.placeholderMedia ? study.cover ?? "" : visual;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        navigate("/", { state: { view: "works" } });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [navigate, open]);

  const sectionKey = pageSections
    .flatMap((section) => [section.id, ...(section.children?.map((child) => child.id) ?? [])])
    .join(" ");

  useEffect(() => {
    const ids = sectionKey.split(" ");
    let frame = 0;

    const update = () => {
      frame = 0;
      const scroller = scrollRef.current;
      if (!scroller) return;
      const marker = Math.min(160, scroller.clientHeight * 0.28);
      const scrollable = scroller.scrollHeight - scroller.clientHeight;
      const atBottom = scrollable > 0 && scroller.scrollTop >= scrollable - 2;
      let current = ids[0];
      if (atBottom) {
        current = ids[ids.length - 1];
      } else {
        for (const id of ids) {
          const node = document.getElementById(id);
          if (node && node.getBoundingClientRect().top <= marker) current = id;
        }
      }
      setActive((previous) => (previous === current ? previous : current));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    const scroller = scrollRef.current;
    update();
    scroller?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      scroller?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, [sectionKey, open]);

  if (!layout) return null;

  const close = () => navigate("/", { state: { view: "works" } });
  const handleActive = grabbing || handleHot;
  const overviewParts = splitOverview(layout.overview ?? study.desc);
  const scrollToSection = (id: string) => {
    const node = document.getElementById(id);
    const scroller = scrollRef.current;
    if (!node || !scroller) return;
    const top = node.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 24;
    scroller.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {open ? (
    <div className="ppt-sheet cs-padpal-test" role="dialog" aria-modal="true" aria-label={layout.openTitle ?? study.title}>
      <motion.button
        type="button"
        className="ppt-sheet__backdrop"
        aria-label="Close"
        tabIndex={-1}
        onClick={close}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
      />
      <motion.div
        className="ppt-sheet__panel"
        data-grabbing={grabbing}
        initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
        animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
        transition={reduceMotion ? { duration: 0.18 } : sheetSpring}
        drag={reduceMotion ? false : "y"}
        dragListener={false}
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.55 }}
        dragMomentum={false}
        onDragStart={() => {
          grabbingRef.current = true;
          setGrabbing(true);
        }}
        onDragEnd={(_, info) => {
          grabbingRef.current = false;
          setGrabbing(false);
          dragged.current = true;
          window.setTimeout(() => {
            dragged.current = false;
          }, 150);
          if (info.offset.y > 110 || info.velocity.y > 520) close();
        }}
        onPointerDown={(event) => {
          dragged.current = false;
          const target = event.target as HTMLElement | null;
          dragFromTop.current = {
            y: event.clientY,
            fromTop: Boolean(target?.closest(".ppt-sheet__grab, .ppt-sheet__handle")),
            tappable: Boolean(target?.closest(".ppt-sheet__grab")),
          };
        }}
        onPointerMove={(event) => {
          const start = dragFromTop.current;
          if (reduceMotion || dragged.current || !start?.fromTop) return;
          if (event.clientY - start.y < 8) return;
          dragged.current = true;
          dragControls.start(event);
        }}
        onPointerUp={(event) => {
          const start = dragFromTop.current;
          const didDrag = dragged.current;
          dragFromTop.current = null;
          dragged.current = false;
          if (!didDrag && start?.tappable && Math.abs(event.clientY - start.y) < 8) close();
        }}
        onPointerCancel={() => {
          dragFromTop.current = null;
          dragged.current = false;
        }}
      >
        <div className="ppt-sheet__grab" aria-hidden="true" />
        <button
          type="button"
          className="ppt-sheet__handle"
          aria-label={`Close ${layout.openTitle ?? study.title}`}
          onClick={() => {
            if (!dragged.current) close();
          }}
          onPointerEnter={() => setHandleHot(true)}
          onPointerLeave={() => setHandleHot(false)}
        >
          <svg width="42" height="10" viewBox="0 0 42 10" fill="none" aria-hidden="true">
            <motion.path
              initial={false}
              animate={{ d: handleActive ? HANDLE_ACTIVE : HANDLE_REST }}
              transition={reduceMotion ? { duration: 0 } : handleSpring}
              fill="currentColor"
            />
          </svg>
        </button>
        <div className="ppt-sheet__scroll" ref={scrollRef}>
        {caseStudyLayout ? (
          <div className="ppt-cs">
            <nav className="ppt-cs-toc" aria-label="Project">
              <ul>
                {pageSections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      aria-current={active === section.id ? "location" : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToSection(section.id);
                      }}
                    >
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="ppt-cs-main">
              <header className="ppt-cs-hero">
                <h1 className="ppt-cs-title">{layout.openTitle ?? study.title}</h1>
                <div className="ppt-cs-lead">
                  {layout.tags.length ? (
                    <p className="ppt-cs-tags">
                      {layout.tags.map((tag, index) => (
                        <span key={tag}>
                          {index > 0 ? <span className="ppt-cs-dot" aria-hidden="true" /> : null}
                          {tag}
                        </span>
                      ))}
                    </p>
                  ) : null}
                  <StudyCopy>
                    {overviewParts.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </StudyCopy>
                  {layout.liveHref ? (
                    <a className="ppt-cs-live" href={layout.liveHref} target="_blank" rel="noopener noreferrer">
                      <span aria-hidden="true">↗</span>
                      {layout.liveLabel ?? "View live product"}
                    </a>
                  ) : null}
                </div>
                <div className="ppt-cs-media">
                  {heroSrc ? <CoverMedia src={heroSrc} className="h-full w-full object-cover" /> : <MediaSlot label="Image" />}
                </div>
                {layout.facts?.length ? (
                  <dl className="ppt-cs-facts">
                    {layout.facts.map((item) => (
                      <div key={item.label}>
                        <dt>{item.label}</dt>
                        <dd>
                          <FactValue value={item.value} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </header>

              <div className="ppt-cs-sections">
                <section id="overview" className="ppt-cs-section">
                  <div className="ppt-cs-block">
                    <StudyKicker>Overview</StudyKicker>
                    <h2 className="ppt-cs-heading">{layout.problemTitle}</h2>
                    <StudyCopy>
                      <p>{layout.problemBody}</p>
                      <p>
                        <span className="ppt-cs-kicker ppt-cs-kicker-inline">{layout.northStarLabel ?? "Design challenge"}</span>
                        {layout.northStar}
                      </p>
                    </StudyCopy>
                  </div>
                </section>

                {layout.solutions?.length ? (
                  <section id="solution" className="ppt-cs-section">
                    <div className="ppt-cs-block">
                      <StudyKicker>Solution</StudyKicker>
                      <h2 className="ppt-cs-heading">{layout.solutionTitle ?? "Solution"}</h2>
                      <div className="ppt-cs-grid">
                        {layout.solutions.map((item) => (
                          <div key={item.title} className="ppt-cs-feature">
                            <h3>{item.title}</h3>
                            <StudyCopy>
                              <p>{item.body}</p>
                            </StudyCopy>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="ppt-cs-stack">
                      {layout.solutions.map((item) =>
                        item.image ? (
                          <div key={`${item.title}-media`} className="ppt-cs-media-block">
                            <h3 className="ppt-cs-subhead">{item.title}</h3>
                            {solutionVideo.test(item.image) ? (
                              <ExpandableClip
                                src={item.image}
                                alt={item.title}
                                sound={item.sound}
                                frame={item.frame}
                                playback={item.playback}
                                playInView
                              />
                            ) : (
                              <ExpandableImage src={item.image} alt={item.title} className="cs-zoom-flush" />
                            )}
                          </div>
                        ) : null,
                      )}
                    </div>
                  </section>
                ) : null}

                {layout.research ? (
                  <section id="research" className="ppt-cs-section">
                    {layout.research.groups.map((group) => (
                      <div key={group.id} id={group.id} className="ppt-cs-block">
                        <StudyKicker>Research</StudyKicker>
                        <h2 className="ppt-cs-heading">{group.title ?? group.label}</h2>
                        {group.body ? (
                          <StudyCopy>
                            <p>{group.body}</p>
                          </StudyCopy>
                        ) : null}
                        {group.competitors ? (
                          <div className="ppt-cs-grid ppt-cs-grid-research">
                            {group.competitors.map((competitor) => (
                              <article key={competitor.name} className="ppt-cs-feature">
                                {competitor.cover ? (
                                  competitor.logo ? (
                                    <div className={`ppt-cs-logo${competitor.logoSurface === "dark" ? " is-dark" : ""}${competitor.logoFit === "word" ? " is-word" : ""}`}>
                                      <img src={competitor.cover} alt="" />
                                    </div>
                                  ) : (
                                    <ExpandableImage src={competitor.cover} alt={competitor.name} className="cs-zoom-audit" />
                                  )
                                ) : null}
                                <h3>{competitor.name}</h3>
                                <div className="ppt-cs-audit">
                                  <p className="ppt-cs-kicker">{group.featureLabel ?? "Pros"}</p>
                                  <ul>
                                    {competitor.features.map((feature) => (
                                      <li key={feature}>
                                        <AuditPoint text={feature} />
                                      </li>
                                    ))}
                                  </ul>
                                  <p className="ppt-cs-kicker">{group.limitationLabel ?? "Cons"}</p>
                                  <ul>
                                    {competitor.limitations.map((limitation) => (
                                      <li key={limitation}>
                                        <AuditPoint text={limitation} />
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </article>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </section>
                ) : null}

                {layout.synthesis ? (
                  <section id="synthesis" className="ppt-cs-section">
                    <div className="ppt-cs-block">
                      <StudyKicker>Synthesis</StudyKicker>
                      <h2 className="ppt-cs-heading">{layout.synthesis.title}</h2>
                      <StudyCopy>
                        <p>{layout.synthesis.body}</p>
                      </StudyCopy>
                    </div>
                    <InformationArchitecture />
                  </section>
                ) : null}

                {layout.ideation ? (
                  <section id="ideation" className="ppt-cs-section">
                    <div className="ppt-cs-block">
                      <StudyKicker>Ideation</StudyKicker>
                      <h2 className="ppt-cs-heading">{layout.ideation.title}</h2>
                      <StudyCopy>
                        {layout.ideation.body.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </StudyCopy>
                    </div>
                    <ExpandableWireframes images={layout.ideation.images} label={layout.ideation.title} />
                  </section>
                ) : null}

                <section id="final-product" className="ppt-cs-section">
                  <div className="ppt-cs-block">
                    <StudyKicker>{layout.finalLabel ?? "Final product"}</StudyKicker>
                    <h2 className="ppt-cs-heading">{layout.finalTitle}</h2>
                    <StudyCopy>
                      <p>{layout.finalBody ?? study.desc}</p>
                    </StudyCopy>
                  </div>
                  {layout.prototypeEmbed ? (
                    <div className="cs-figma-embed ppt-cs-embed">
                      <iframe
                        title={`${layout.finalTitle} high-fidelity Figma prototype`}
                        src={layout.prototypeEmbed}
                        allowFullScreen
                        allow="fullscreen"
                        loading="lazy"
                      />
                    </div>
                  ) : layout.prototype ? (
                    <ExpandableClip src={layout.prototype} alt={study.title} playback />
                  ) : visual ? (
                    <figure className="ppt-cs-media">
                      <CoverMedia src={visual} alt={study.title} className="h-full w-full object-cover" />
                    </figure>
                  ) : (
                    <MediaSlot label="Image" />
                  )}
                </section>

                <section className="ppt-cs-section ppt-cs-next">
                  <StudyKicker>Other projects</StudyKicker>
                  <div className="ppt-cs-next-grid">
                    {next.map((item) => (
                      <Link key={item.id} to={`/case/${item.id}`} className="ppt-cs-next-card">
                        <div className="ppt-cs-next-media">
                          <img src={item.image} alt="" loading="lazy" decoding="async" />
                        </div>
                        <p className="ppt-cs-tags">{item.client}</p>
                        <h2 className="ppt-cs-heading">{item.title}</h2>
                      </Link>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        ) : (
        <div className="ppt-sheet__col">
        <header className="ppt-intro">
          <h1 className="ppt-intro__title">{layout.openTitle ?? study.title}</h1>
          <div className="ppt-intro__media">
            {heroSrc ? <CoverMedia src={heroSrc} className="h-full w-full object-cover" /> : <MediaSlot label="Image" />}
          </div>
          {layout.facts?.length ? (
            <dl className="ppt-intro__facts">
              {layout.facts.map((item) => (
                <div key={item.label} className="ppt-intro__fact">
                  <dt>{item.label}</dt>
                  <dd>
                    <FactValue value={item.value} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {layout.liveHref ? (
            <a className="ppt-intro__live" href={layout.liveHref} target="_blank" rel="noopener noreferrer">
              {layout.liveLabel ?? "View live product"}
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </header>
      <main className="ppt-sheet__body">

        <section id="overview" className="mb-20 scroll-mt-8">
          {editorial ? (
            <div className="cs-tokyo-overview">
              <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "overview" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
                Overview
              </p>
              <h2 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
                {study.client}
              </h2>
              <p className="cs-tokyo-overview-body">{layout.overview ?? study.desc}</p>
            </div>
          ) : (
            <>
          <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "overview" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
            Overview
          </p>
            <p className="mb-5 font-sans text-[17px] leading-[1.65] text-[#404040]">{layout.overview ?? study.desc}</p>
          <dl className="mt-9 grid grid-cols-1 gap-8 rounded-xl bg-[#1e1a15]/[0.02] p-6 sm:grid-cols-2 sm:gap-x-[72px]">
            {layout.meta.map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5">
                <dt className="font-sans text-[15px] font-medium text-[#5a5248]">{item.label}</dt>
                <dd className="font-sans text-[17px] leading-[1.55] text-[#404040]">
                  {item.value.split("\n").map((line, index) => (
                    <span key={line}>
                      {index > 0 ? <br /> : null}
                      {line}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
            </>
          )}
        </section>

        {layout.backgroundTitle ? (
        <section id="background" className="mb-20 scroll-mt-8">
          <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "background" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
            Background
          </p>
          <h2 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
            {layout.backgroundTitle}
          </h2>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {layout.backgroundCards?.map((concept) => (
              <li
                key={concept.title}
                className="rounded-[20px] border border-white/80 bg-white/70 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(30,26,21,0.04),0_12px_32px_-18px_rgba(30,26,21,0.22)] backdrop-blur-xl"
              >
                <h3 className="m-0 font-sans text-[17px] font-medium leading-[1.35] tracking-[-0.015em] text-[#1e1a15]">
                  {concept.title}
                </h3>
                <p className="mb-0 mt-2 font-sans text-[15px] leading-[1.55] text-[#5c564e]">{concept.body}</p>
              </li>
            ))}
          </ul>
          {layout.backgroundNote ? (
            <p className="mb-0 mt-4 text-center font-sans text-[15px] italic leading-[1.55] text-[#626262]">
              {layout.backgroundNote}
            </p>
          ) : null}
        </section>
        ) : null}

        <section id="problem" className="mb-20 scroll-mt-8">
          <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "problem" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
            Problem
          </p>
          <h2 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
            {layout.problemTitle}
          </h2>
          <p className="mb-5 font-sans text-[17px] leading-[1.65] text-[#404040]">{layout.problemBody}</p>
          <div className={`cs-challenge rounded-xl border p-8${editorial ? " cs-spotlight border-[#1e1a15]/[0.08] bg-white" : " border-[#0066cc]/10 bg-[#0066cc]/[0.04]"}`}>
            <p className="mb-3 flex items-center gap-2.5 font-mono text-[12px] font-medium tracking-normal text-[#5a5248]">
              {layout.northStarLabel ? null : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              )}
              {layout.northStarLabel ?? "Our North Star"}
            </p>
            <p className="m-0 font-sans text-[17px] font-medium leading-[1.65] text-[#404040]">
              {layout.northStar}
            </p>
          </div>
        </section>

        {layout.solutions?.length ? (
          <section id="solution" className="mb-20 scroll-mt-8">
            <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "solution" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
              Solution
            </p>
            <SolutionCarousel items={layout.solutions} />
          </section>
        ) : null}

        {layout.research ? (
          <section id="research" className="mb-20 scroll-mt-8">
            <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "research" || layout.research.groups.some((group) => group.id === active) ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
              Research
            </p>
            {layout.research.groups.map((group, index) => (
              <div key={group.id} id={group.id} className={`scroll-mt-8 ${index > 0 ? "mt-14" : ""}`}>
                {group.lead ? (
                  <h3 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
                    {group.label}
                  </h3>
                ) : (
                  <h2 className="mb-4 font-mono text-[12px] font-medium tracking-normal text-[#5a5248]">
                    {group.label}
                  </h2>
                )}
                {group.title ? (
                  <h3 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
                    {group.title}
                  </h3>
                ) : null}
                {group.intro ? (
                  <p className="m-0 font-sans text-[17px] leading-[1.65] text-[#6b6560]">{group.intro}</p>
                ) : null}
                {group.body ? (
                  <p className="m-0 font-sans text-[17px] leading-[1.65] text-[#404040]">{group.body}</p>
                ) : null}
                {group.videos ? (
                  <div className="cs-watch">
                    {group.videos.map((video, videoIndex) => {
                      const icon = (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M7 17 17 7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                          <path d="M9 7h8v8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      );
                      return video.href ? (
                        <a
                          key={video.href}
                          className="cs-watch-link"
                          href={video.href}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {video.title}
                          {icon}
                        </a>
                      ) : (
                        <div key={`${video.title}-${videoIndex}`} className="cs-watch-link is-placeholder">
                          {video.title}
                          {icon}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                {group.notes ? (
                  <ul className="cs-note-grid">
                    {group.notes.map((note) => (
                      <li key={note.index} className="cs-note-card cs-spotlight">
                        <p className="cs-note-index">{note.index}</p>
                        <h3>{note.title}</h3>
                        <p>{note.body}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {group.board ? <InterviewExplorer /> : null}
                {group.slot ? <MediaSlot label="Image" className="cs-media-slot-board" /> : null}
                {group.image ? (
                  <ExpandableImage
                    src={group.image}
                    alt="Interview findings grouped by visual impairment, preferred method of gaming, pain points, and helpful accessibility features."
                  />
                ) : null}
                {group.competitors ? (
                  <ul className="cs-audit-grid">
                    {group.competitors.map((competitor, competitorIndex) => (
                      <li key={`${group.id}-${competitorIndex}`} className="cs-audit-card cs-spotlight">
                        <div>
                          <h3>{competitor.name}</h3>
                          {competitor.body ? <p>{competitor.body}</p> : null}
                        </div>
                        {competitor.cover ? (
                          competitor.logo ? (
                            <div className={`cs-audit-logo${competitor.logoSurface === "dark" ? " is-dark" : ""}${competitor.logoFit === "word" ? " is-word" : ""}`}>
                              <img src={competitor.cover} alt="" />
                            </div>
                          ) : (
                            <ExpandableImage src={competitor.cover} alt={competitor.name} className="cs-zoom-audit" />
                          )
                        ) : (
                          <MediaSlot label="Image" className="cs-audit-cover" />
                        )}
                        <div className="cs-audit-foot">
                          <h3>{group.featureLabel ?? "Relevant Accessibility Features"}</h3>
                          <ul>
                            {competitor.features.map((feature) => (
                              <li key={feature}>
                                <AuditPoint text={feature} />
                              </li>
                            ))}
                          </ul>
                          <h3>{group.limitationLabel ?? "Limitations"}</h3>
                          <ul>
                            {competitor.limitations.map((limitation) => (
                              <li key={limitation}>
                                <AuditPoint text={limitation} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        {layout.synthesis ? (
          <section id="synthesis" className="mb-20 scroll-mt-8">
            <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "synthesis" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
              Synthesis
            </p>
            <h2 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
              {layout.synthesis.title}
            </h2>
            <p className="font-sans text-[17px] leading-[1.65] text-[#404040]">{layout.synthesis.body}</p>
            <InformationArchitecture />
          </section>
        ) : null}

        {layout.ideation ? (
          <section id="ideation" className="mb-20 scroll-mt-8">
            <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "ideation" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
              Ideation
            </p>
            <h2 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
              {layout.ideation.title}
            </h2>
            <div className="flex flex-col gap-4">
              {layout.ideation.body.map((paragraph) => (
                <p key={paragraph} className="m-0 font-sans text-[17px] leading-[1.65] text-[#404040]">
                  {paragraph}
                </p>
              ))}
            </div>
            <ExpandableWireframes images={layout.ideation.images} label={layout.ideation.title} />
          </section>
        ) : null}

        <section id="final-product" className="mb-20 scroll-mt-8">
          <p className={`cs-section-label mb-5 font-mono text-[14px] font-medium tracking-normal ${active === "final-product" ? "text-[var(--brand)]" : "text-[#8a8a8a]"}`}>
            {layout.finalLabel ?? "Final product"}
          </p>
          <h2 className="mb-6 font-sans text-[clamp(28px,3.5vw,36px)] font-medium leading-[1.15] tracking-[-0.035em]">
            {layout.finalTitle}
          </h2>
          <p className="mb-6 font-sans text-[17px] leading-[1.65] text-[#404040]">{layout.finalBody ?? study.desc}</p>
          {layout.prototypeEmbed ? (
            <div className="cs-figma-embed">
              <iframe
                title={`${layout.finalTitle} high-fidelity Figma prototype`}
                src={layout.prototypeEmbed}
                allowFullScreen
                allow="fullscreen"
                loading="lazy"
              />
            </div>
          ) : layout.prototype ? (
            <ExpandableClip src={layout.prototype} alt={study.title} playback />
          ) : visual ? (
            <figure className="m-0">
              <CoverMedia src={visual} alt={study.title} className="w-full rounded-2xl" />
            </figure>
          ) : (
            <MediaSlot label="Image" />
          )}
        </section>

        <div className="mt-14 border-t border-[#e7e2da] pt-14">
          <p className="font-mono text-[14px] font-medium tracking-normal text-[#b5b5b5]">
            Up next
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {next.map((item) => (
              <Link
                key={item.id}
                to={`/case/${item.id}`}
                className="flex flex-col rounded-[16px] bg-white/55 p-2 text-inherit no-underline shadow-[0_1px_8px_rgba(0,0,0,0.05)] backdrop-blur-md transition hover:-translate-y-1 hover:shadow-[0_6px_20px_rgba(0,0,0,0.09)]"
              >
                <div className="aspect-video w-full overflow-hidden rounded-lg">
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-3 px-3.5 pb-3 pt-4">
                  <span className="font-sans text-[15px] font-medium">{item.client}</span>
                  <span className="font-sans text-[26px] font-medium leading-[1.1] tracking-[-0.03em]">{item.title}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
        </div>
        )}
        </div>
      </motion.div>
    </div>
      ) : null}
    </AnimatePresence>
  );
}
