import type { ReactNode } from 'react';
import { goblinShapes } from '../art/goblinShapes';
import { Character } from '../components/Goblin';
import { Chip, SceneJar } from './art';

const TABLE = (
  <path d="M4 152Q100 143 198 151Q200 160 190 163Q100 170 12 163Q2 160 4 152Z" fill="#cdbf98" />
);

const PICTURES: Record<string, ReactNode> = {
  /** A pay envelope tips its chips onto the table. */
  pay: (
    <>
      {TABLE}
      <g transform="rotate(24 70 70)">
        <path d="M18 34L122 30L126 98L22 104Z" fill="#a9824f" />
        <path d="M14 30L118 26L122 94L18 100Z" fill="#dcb97c" />
        <path d="M118 26L122 94L74 60Z" fill="#c29a5b" />
        <path d="M118 26L122 94L132 88L129 30Z" fill="#8c6839" />
        <path
          d="M30 46L64 44.6M30 56L52 55"
          stroke="#8c6839"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <Chip kind="25" x={128} y={92} rot={48} />
      <Chip kind="100" x={148} y={114} rot={-24} />
      <Chip kind="1k" x={122} y={148} rot={-6} />
      <Chip kind="500" x={156} y={148} rot={5} />
      <Chip kind="100" x={138} y={137} rot={9} />
    </>
  ),
  /** The goblin's hand lets a chip go over a jar. */
  feed: (
    <>
      {TABLE}
      <SceneJar jar="groceries" x={86} y={156} scale={0.62} kinds={['100', '500']} fill={0.42} />
      <Chip kind="500" x={88} y={42} rot={-16} />
      <path
        d="M204 2Q168 2 140 16"
        fill="none"
        stroke="#5b9a4b"
        strokeWidth="25"
        strokeLinecap="round"
      />
      <path
        d="M204 -2Q168 -4 138 11"
        fill="none"
        stroke="#8bc34a"
        strokeWidth="17"
        strokeLinecap="round"
      />
      <path d="M172 -10Q166 6 172 20" fill="none" stroke="#8a3b3f" strokeWidth="9" />
      <path
        d="M134 20L108 30M130 13L104 18M132 26L118 40"
        stroke="#5b9a4b"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M134 14L106 23M132 8L104 12"
        stroke="#8bc34a"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <ellipse cx="136" cy="14" rx="15" ry="13" fill="#8bc34a" />
    </>
  ),
  /** The gold chip drops into the last jar while he holds his breath. */
  finish: (
    <>
      {TABLE}
      <Character shapes={goblinShapes('impressed')} x={54} y={156} size={112} />
      <SceneJar jar="fun" x={148} y={157} scale={0.6} kinds={['100', '25', '500']} fill={0.72} />
      <Chip kind="rest" x={148} y={34} rot={14} scale={1.15} />
      <path
        d="M130 8V18M148 2V14M166 8V18"
        stroke="#c29a5b"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </>
  ),
};

export const StepPicture = ({ name }: { name: string }) => (
  <svg viewBox="0 0 200 168" aria-hidden="true">
    {PICTURES[name]}
  </svg>
);
