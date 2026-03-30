import { useLayoutEffect, useState } from "react";

/**
 * 处理 Preact/motion 初始化时序问题
 * 在下一帧后触发重新渲染，确保 ref 和布局都已完成
 */
export function useMotionReady() {
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    setTimeout(() => {
      setReady(true);
    }, 0);
  }, []);

  return ready;
}
