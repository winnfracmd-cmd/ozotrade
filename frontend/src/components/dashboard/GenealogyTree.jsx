import React from "react";
import { UserPlus } from "lucide-react";

export const NodeCard = ({ node, isRoot, isSelf, onOpen }) => (
  <button type="button" onClick={() => onOpen(node.member_id)} disabled={isRoot} data-testid={`tree-node-${node.member_id}`}
    title={`${node.name} (${node.member_id})`}
    className={`group mx-auto flex w-full max-w-[150px] flex-col items-center rounded-2xl border px-1 py-2.5 transition-[border-color,background-color,transform] duration-200 ${
      isRoot ? "border-[#00D68F]/60 bg-[#00D68F]/[0.08]" : "border-[#243244] bg-[#141E2B] hover:border-[#00A8FF]/50 active:scale-95"
    }`}>
    <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold md:h-11 md:w-11 ${isSelf ? "bg-gradient-to-br from-[#00D68F] to-[#00A8FF] text-[#04150E]" : "bg-[#00A8FF]/[0.14] text-[#00A8FF]"}`}>
      {node.name.charAt(0).toUpperCase()}
    </span>
    <span className="mt-1.5 w-full truncate text-center text-[13px] font-bold text-white">{node.name.split(" ")[0]}</span>
    <span className="w-full truncate text-center text-[12px] font-semibold tracking-tighter text-[#9AA7B7] sm:tracking-normal">{node.member_id}</span>
    <span className="mt-1 text-[12px] font-semibold tracking-tighter text-[#9AA7B7] sm:tracking-normal">
      <span className="text-[#00D68F]">L {node.left_count}</span> · <span className="text-[#00A8FF]">R {node.right_count}</span>
    </span>
  </button>
);

export const EmptySlot = ({ side }) => (
  <div data-testid={`tree-empty-${side}`} className="mx-auto flex w-full max-w-[150px] flex-col items-center rounded-2xl border border-dashed border-[#243244] px-1.5 py-2.5 text-[#5f6d80]">
    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-[#243244] md:h-11 md:w-11">
      <UserPlus className="h-4 w-4" aria-hidden="true" />
    </span>
    <span className="mt-1.5 text-[13px] font-bold">Empty</span>
    <span className="text-[12px] font-semibold">{side === "L" ? "Left" : "Right"}</span>
  </div>
);

const Line = ({ className }) => <span aria-hidden="true" className={`absolute bg-[#243244] ${className}`} />;

function renderSubtree({ node, depth, maxDepth, rootId, selfId, onOpen }) {
  return (
  <div className="flex min-w-0 flex-col items-center">
    <NodeCard node={node} isRoot={node.member_id === rootId} isSelf={node.member_id === selfId} onOpen={onOpen} />
    {depth < maxDepth && (
      <>
        <span aria-hidden="true" className="h-4 w-px bg-[#243244]" />
        <div className="relative flex w-full">
          <Line className="left-1/4 right-1/4 top-0 h-px" />
          {[["left", "L"], ["right", "R"]].map(([key, side]) => (
            <div key={side} className="relative min-w-0 flex-1 px-0.5 pt-4 md:px-1.5">
              <Line className="left-1/2 top-0 h-4 w-px" />
              {node[key]
                ? renderSubtree({ node: node[key], depth: depth + 1, maxDepth, rootId, selfId, onOpen })
                : <EmptySlot side={side} />}
            </div>
          ))}
        </div>
      </>
    )}
  </div>
);
}

export const Subtree = (props) => renderSubtree(props);
