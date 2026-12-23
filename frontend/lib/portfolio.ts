export const profile = {
  name: "Anxo Fandi\u00f1o", email: "jgsops@proton.me",
  github: "https://github.com/jgs",
  linkedin: "https://www.linkedin.com/in/anxo-fandi%C3%B1o-65094a217/",
  twitter: "https://x.com/jgsops",
};

export const projects = [
  {
    slug: "romtrack", number: "01", name: "ROMtrack", category: "Rehabilitation / Computer vision",
    summary: "Did the exercise reach the range?",
    description: "A browser app that counts rehabilitation repetitions, measures range of motion, and flags compensations from a webcam. The video stays on the device.",
    stack: ["JavaScript", "MediaPipe Pose", "One Euro filter", "Node test runner"],
    repo: "https://github.com/jgs/Romtrack",
    demo: "https://jgs.github.io/Romtrack/",
    image: "/portfolio/romtrack-report.png", poster: null,
    imageAlt: "ROMtrack session report with summary cards, an angle-over-time chart and a per-repetition table",
    mediaLabel: "Report from an automated end-to-end test / synthetic pose input",
    question: "Can a laptop camera give a physiotherapist an objective log of exercises done at home?",
    approach: "MediaPipe Pose runs in the browser. Each exercise maps landmarks to one joint angle plus compensation checks. A One Euro filter and a hysteresis counter turn that angle stream into repetitions with peak angle, range of motion, and quality. After the first real webcam session logged a phantom 178° repetition on re-entering the frame, a gate now resets the pipeline after tracking gaps and drops physically implausible jumps.",
    boundary: "Angles from 2D video are approximate and depend on camera position. The counting logic is benchmarked on synthetic trajectories; agreement with a goniometer and accuracy on real patients have not been validated. ROMtrack is a support tool, not a medical device.",
    steps: ["Webcam / video", "Pose landmarks", "Joint angle + filtering", "Repetition counter", "Physio report"],
    action: { href: "https://jgs.github.io/Romtrack/", label: "Try the live demo" },
  },
  {
    slug: "squat-judge", number: "02", name: "Squat Judge", category: "Human movement / Computer vision",
    summary: "Looking at movement. Understanding the mechanics.",
    description: "Squat analysis through pose estimation, joint angles, and sequence classification, built as a university final project.",
    stack: ["Python", "YOLOv8 Pose", "TensorFlow / LSTM", "Streamlit"],
    repo: "https://github.com/jgs/Squat-Judge", demo: null, image: null, poster: null, imageAlt: "",
    mediaLabel: "Project architecture / illustrated overview",
    question: "How can a camera help make the mechanics of a squat easier to inspect?",
    approach: "The repository combines pose estimation with joint-angle geometry and a sequence model. A Streamlit interface brings the analysis together, with a separate live demo and voice controls documented in the project.",
    boundary: "An experimental assistive project. Performance has not been independently validated here, and the analysis does not replace professional assessment.",
    steps: ["Video / webcam", "Pose estimation", "Sequence classification", "Visual / audio feedback"], action: null,
  },
  {
    slug: "barpath-ai", number: "03", name: "BarPath AI", category: "Computer vision / Video analysis",
    summary: "Every lift leaves a path.",
    description: "Tracking barbell trajectories from training footage, with annotated video exports for review.",
    stack: ["Python", "OpenCV", "Streamlit", "Video processing"],
    repo: "https://github.com/jgs/barpath-ai", demo: null,
    image: "https://raw.githubusercontent.com/jgs/barpath-ai/main/assets/demo/squat-demo.gif",
    poster: "/portfolio/barpath-poster.png",
    imageAlt: "Squat tracking demonstration published in the BarPath AI repository",
    mediaLabel: "Recorded project demo / from the repository",
    question: "What can the path of a barbell tell us about a lift?",
    approach: "Video frames pass through an OpenCV detector and centroid smoothing before the app draws the bar path. The repository also documents repetition counting, pixel-based velocity, and an optional adapter for custom YOLO weights.",
    boundary: "The default detector is an OpenCV baseline. Velocity is measured in pixels per second; calibrated physical velocity is listed as future work in the repository.",
    steps: ["Training footage", "Barbell detection", "Trajectory smoothing", "Annotated export"], action: null,
  },
] as const;

export type PortfolioProject = (typeof projects)[number];
