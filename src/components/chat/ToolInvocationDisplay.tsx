"use client";

import { Loader2, FilePlus, FileEdit, Trash2, FolderEdit, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolInvocationArgs {
  command?: string;
  path?: string;
  new_path?: string;
  [key: string]: unknown;
}

interface ToolInvocation {
  toolName: string;
  args: ToolInvocationArgs;
  state: "partial-call" | "call" | "result";
  result?: unknown;
}

interface ToolInvocationDisplayProps {
  toolInvocation: ToolInvocation;
}

interface ToolDisplayInfo {
  icon: React.ReactNode;
  message: string;
}

function getToolDisplayInfo(toolInvocation: ToolInvocation): ToolDisplayInfo {
  const { toolName, args } = toolInvocation;
  const path = args.path || "file";
  const command = args.command;

  if (toolName === "str_replace_editor") {
    switch (command) {
      case "create":
        return {
          icon: <FilePlus className="w-3 h-3" />,
          message: `Creating ${path}`,
        };
      case "str_replace":
        return {
          icon: <FileEdit className="w-3 h-3" />,
          message: `Editing ${path}`,
        };
      case "insert":
        return {
          icon: <FileEdit className="w-3 h-3" />,
          message: `Inserting into ${path}`,
        };
      case "view":
        return {
          icon: <FileEdit className="w-3 h-3" />,
          message: `Reading ${path}`,
        };
      default:
        return {
          icon: <FileEdit className="w-3 h-3" />,
          message: `Modifying ${path}`,
        };
    }
  }

  if (toolName === "file_manager") {
    switch (command) {
      case "rename":
        return {
          icon: <FolderEdit className="w-3 h-3" />,
          message: `Renaming ${path}${args.new_path ? ` to ${args.new_path}` : ""}`,
        };
      case "delete":
        return {
          icon: <Trash2 className="w-3 h-3" />,
          message: `Deleting ${path}`,
        };
      default:
        return {
          icon: <FolderEdit className="w-3 h-3" />,
          message: `Managing ${path}`,
        };
    }
  }

  // Fallback for unknown tools
  return {
    icon: <Wrench className="w-3 h-3" />,
    message: toolName,
  };
}

export function ToolInvocationDisplay({ toolInvocation }: ToolInvocationDisplayProps) {
  const isCompleted = toolInvocation.state === "result" && toolInvocation.result;
  const displayInfo = getToolDisplayInfo(toolInvocation);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 mt-2 px-3 py-1.5 rounded-lg text-xs border",
        isCompleted
          ? "bg-emerald-50 border-emerald-200"
          : "bg-neutral-50 border-neutral-200"
      )}
      data-testid="tool-invocation-display"
    >
      {isCompleted ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500" data-testid="completed-indicator" />
          <span className={cn("text-emerald-700", "flex items-center gap-1.5")}>
            {displayInfo.icon}
            {displayInfo.message}
          </span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" data-testid="loading-indicator" />
          <span className="text-neutral-700 flex items-center gap-1.5">
            {displayInfo.icon}
            {displayInfo.message}
          </span>
        </>
      )}
    </div>
  );
}
