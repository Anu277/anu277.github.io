export interface ResumeExperience {
  company: string
  role: string
  location: string
  period: string
  highlights: string[]
}

export interface ResumeEducation {
  school: string
  degree: string
  period: string
  detail: string
}

export interface ResumeCapability {
  title: string
  summary: string
  skills: string[]
  proofLabel: string
  proofHref: string
}

export const RESUME_SUMMARY =
  'AI Engineer building production systems across generative AI, computer vision, local inference, and edge deployment, with hands-on ownership from model evaluation to product integration.'

export const RESUME_EXPERIENCE: ResumeExperience[] = [
  {
    company: 'Eizen AI',
    role: 'AI Engineer',
    location: 'In-office, Hyderabad · On-site, Vantara, Gujarat',
    period: 'Nov 2025 - Jul 2026',
    highlights: [
      'Gathered requirements and defined **CV use cases** with **Vantara** stakeholders, building **POCs** and iterating on feedback.',
      'Trained an **attentive probe** on frozen **V-JEPA 2.1** for **bear-behavior recognition**: **75.5%** accuracy, **72.6%** F1, **66.9%** clustering.',
      'Deployed **CV inference pipelines** on **Vantara**’s **on-premise GPU/CPU** infrastructure, keeping data processing and storage within the client environment to meet strict **data-isolation** requirements.',
      'Cut **V-JEPA 2** (**375.5M**-parameter) inference latency **7.2x** (**211.9ms** to **28.9ms**) via an **FP16 TensorRT** engine, then cut per-frame latency further with **NVIDIA DeepStream SDK**; GPU memory down **39%**.',
      'Unified the existing **Kafka** consumer and CV inference services in a single container, reducing per-frame latency from **67 ms** to **20 ms** (**70%**) and supporting **Kubernetes/KEDA**-based autoscaling.',
      'Raised **leopard-detection** accuracy from **83%** to **92%** using **DINO**-assisted auto-annotation with human validation; shipped inference to **NVIDIA Jetson** edge devices.',
      'Developed a **semi-automatic annotation platform**, reducing labeling time by **70%** through model-assisted pre-labeling and lightweight human correction of bounding boxes/false detections; added **multi-user assignment** and **batch export**.',
      'Delivered a **procurement-verification** POC combining **YOLOv8-OBB** digit recognition, on **Raspberry Pi**, **Gemini API** for text extraction, and live-scale readings to flag weight discrepancies.',
      'Prototyped a video-to-motion **behavior-cloning** POC in **NVIDIA Isaac Sim** (**AMPLIFY**) for an industrial **robot arm**’s pick-and-place task.',
      'Automated **dataset labeling** with a **cron-triggered** pipeline dispatching edge-device image batches to a **DINOv2 + SAM** auto-annotation workflow.',
      'Migrated **OCR** from **Tesseract** to **PaddleOCR** for layout-aware UI extraction, achieving **91%** word accuracy across **150+** system-monitoring screenshots.',
    ],
  },
  {
    company: 'GLOOMDEV',
    role: 'Web Developer, Intern | Full Stack (Backend Emphasis)',
    location: 'Remote',
    period: 'Jul 2024 - Dec 2024',
    highlights: [
      'Developed gloom-dev.com within the first month, focusing on backend integration and deployment workflows.',
      'Delivered a scalable full-stack e-commerce platform using the MERN stack with secure API and database architecture.',
      'Integrated the Razorpay payment gateway, completing 50+ test transactions in staging.',
      'Built a conversational chatbot using LangChain with the Gemini API as the backend LLM.',
    ],
  },
]

export const RESUME_EDUCATION: ResumeEducation = {
  school: 'Jawaharlal Nehru Technological University Hyderabad',
  degree: 'B.Tech, Computer Science (AI & Machine Learning)',
  period: 'Dec 2021 - Jul 2025',
  detail: 'CGPA: 6.98/10.00',
}

export const RESUME_CAPABILITIES: ResumeCapability[] = [
  {
    title: 'Computer vision systems',
    summary: 'Build detection, video understanding, OCR, tracking, and dataset pipelines for imperfect real-world inputs.',
    skills: ['PyTorch', 'YOLO', 'OpenCV', 'V-JEPA', 'DINOv2', 'SAM', 'PaddleOCR'],
    proofLabel: 'Bear behavior recognition',
    proofHref: '/projects/bear-behavior-recognition',
  },
  {
    title: 'Generative AI and retrieval',
    summary: 'Design grounded RAG, agentic research, local language-model, speech, and document intelligence workflows.',
    skills: ['LangGraph', 'LangChain', 'RAG', 'ChromaDB', 'llama.cpp', 'Gemini SDK', 'Whisper'],
    proofLabel: 'Paper Tail research agent',
    proofHref: '/projects/paper-tail',
  },
  {
    title: 'Edge inference and optimization',
    summary: 'Move models onto constrained hardware with profiling, accelerated runtimes, and deployment-aware architecture.',
    skills: ['TensorRT', 'DeepStream', 'ONNX', 'CUDA', 'Jetson', 'Raspberry Pi', 'Vulkan'],
    proofLabel: 'DeepStream optimization',
    proofHref: '/projects/deepstream-tensorrt-optimization',
  },
  {
    title: 'AI product infrastructure',
    summary: 'Connect models to reliable APIs, data services, evaluation loops, annotation workflows, and usable products.',
    skills: ['FastAPI', 'Docker', 'PostgreSQL', 'Redis', 'Kafka', 'GCP Cloud Run', 'Tauri'],
    proofLabel: 'AI annotation platform',
    proofHref: '/projects/ai-annotation-platform',
  },
]

export const RESUME_SKILLS: Record<string, string[]> = {
  Languages: ['Python', 'C++', 'JavaScript', 'SQL', 'TypeScript'],
  'ML & Deep Learning': [
    'PyTorch',
    'scikit-learn',
    'NumPy',
    'pandas',
    'Hugging Face Transformers',
    'Vertex AI',
  ],
  'Computer Vision': [
    'YOLO',
    'OpenCV',
    'MediaPipe',
    'SAM',
    'DINOv2',
    'CLIP',
    'PaddleOCR',
    'V-JEPA',
  ],
  'LLM & GenAI Tools': [
    'Gemini SDK',
    'LangChain',
    'LangGraph',
    'ChromaDB',
    'RAG',
    'llama.cpp',
    'Whisper',
    'whisper.cpp',
  ],
  'Inference & Deployment': [
    'TensorRT',
    'NVIDIA Triton',
    'NVIDIA DeepStream SDK',
    'ONNX',
    'NVDEC',
    'Docker',
    'CUDA',
    'Vulkan',
  ],
  'Simulation & Edge': [
    'NVIDIA Isaac Sim',
    'NVIDIA Jetson',
    'Raspberry Pi',
  ],
  'Backend & Data': [
    'FastAPI',
    'Tauri',
    'Node.js',
    'REST APIs',
    'Kafka',
    'MongoDB',
    'MySQL',
    'PostgreSQL',
    'Redis',
    'GCP Cloud Run',
  ],
  Tools: ['Git', 'Linux'],
}

export const RESUME_ACHIEVEMENTS = [
  '"Exceptional Intern of the Month" during web-development internship at GLOOMDEV.',
  'Led 24 members across 6 groups for the technical execution of the college annual tech fest.',
]
