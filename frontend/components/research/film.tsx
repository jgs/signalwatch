"use client";

import { useRef } from "react";
import { useNear } from "./near";

/** The video of a find. Its cover waits until the reader comes near. */
export function Film({ name, title, length, note }: { name: string; title: string; length: string; note?: string }) {
  const video = useRef<HTMLVideoElement>(null), near = useNear(video, "900px", true);
  return (
    <figure className="rx-video">
      <video ref={video} controls preload="none" poster={near ? `/video/${name}.jpg` : undefined} width={1280} height={720}><source src={`/video/${name}.mp4`} type="video/mp4" /></video>
      <figcaption>“{title}”, {length}, in Spanish{note ? `. ${note}` : ""}</figcaption>
    </figure>
  );
}
