import spu from "../assets/images/papers/spu.png";
import chunk from "../assets/images/papers/chunkkv.png";
import diff from "../assets/images/papers/diffadapt.png";
import memory from "../assets/images/papers/dmem.png";

export const projects = [
  {
    name: "Science Prediction Universe",
    venue: "UniPat AI · arXiv",
    figure: spu,
    summary:
      "Each task asks an agent to rank experimental outcomes. The 100 public tasks draw on 85 papers. The 16 private tasks use unpublished experiments.",
    links: [
      ["Project", "https://spu.unipat.ai"],
      ["Paper", "https://arxiv.org/abs/2611.15049"],
      ["Dataset", "https://huggingface.co/datasets/UnipatAI/SPU"],
      ["Code", "https://github.com/UniPat-AI/SPU"],
    ],
  },
  {
    name: "ChunkKV",
    venue: "NeurIPS 2025",
    figure: chunk,
    summary:
      "When memory is limited, preserving groups of nearby tokens can retain context that is lost when tokens are selected individually. ChunkKV compresses the KV cache in chunks.",
    links: [["Paper", "https://arxiv.org/abs/2502.00299"]],
  },
  {
    name: "DiffAdapt",
    venue: "ICLR 2026",
    figure: diff,
    summary:
      "A single reasoning budget can waste tokens on easy questions and leave too few for hard ones. DiffAdapt adjusts the budget to the difficulty of each question.",
    links: [["Paper", "https://arxiv.org/abs/2510.19669"]],
  },
  {
    name: "δ-mem",
    venue: "NeurIPS 2026",
    figure: memory,
    summary:
      "How can an assistant retain information across interactions? δ-mem updates a compact memory state with a delta rule while keeping the attention backbone frozen.",
    links: [["Paper", "https://arxiv.org/abs/2605.12357"]],
  },
];

export const names = ["SPU", "ChunkKV", "DiffAdapt", "δ-mem"];
