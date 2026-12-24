"use client"

import { useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, Vector3, type Camera, type Group } from "three"

import {
  ARRIVAL_DISTANCE, DEVICE_TOP, JOURNEY_LAYOUT, MAP_LABEL, MAP_LABEL_EASE, MAX_FRAME_TIME_FOR_LABELS, PACKET_REACH,
} from "@/constants/scene"

import { placeLabels } from "./labels"
import type { LabelElements } from "./MapLabels"
import type { MapNode } from "./maps/types"
