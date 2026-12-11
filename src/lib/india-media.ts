import campus from "@/assets/india/campus-exterior-full.asset.json";
import campusThumb from "@/assets/india/campus-exterior-thumb.asset.json";
import entrance from "@/assets/india/campus-entrance-full.asset.json";
import entranceThumb from "@/assets/india/campus-entrance-thumb.asset.json";
import stage from "@/assets/india/innovation-stage-full.asset.json";
import stageThumb from "@/assets/india/innovation-stage-thumb.asset.json";
import workspace from "@/assets/india/collaborative-workspace-full.asset.json";
import workspaceThumb from "@/assets/india/collaborative-workspace-thumb.asset.json";
import lounge from "@/assets/india/networking-lounge-full.asset.json";
import loungeThumb from "@/assets/india/networking-lounge-thumb.asset.json";
import seating from "@/assets/india/lounge-seating-full.asset.json";
import seatingThumb from "@/assets/india/lounge-seating-thumb.asset.json";
import innovation from "@/assets/india/innovation-space-full.asset.json";
import innovationThumb from "@/assets/india/innovation-space-thumb.asset.json";
import seminar from "@/assets/india/seminar-hall-full.asset.json";
import seminarThumb from "@/assets/india/seminar-hall-thumb.asset.json";
export { default as seminarVideo } from "@/assets/india/seminar-tour.asset.json";
export { default as seminarPoster } from "@/assets/india/seminar-poster.asset.json";
export const indiaCampus = campus;
import auditorium from "@/assets/india/auditorium.asset.json";
import auditoriumStageView from "@/assets/india/auditorium-stage-view-full.asset.json";
import auditoriumStageViewThumb from "@/assets/india/auditorium-stage-view-thumb.asset.json";
export const indiaPhotos = [
  {
    full: campus.url,
    thumb: campusThumb.url,
    title: "Campus exterior",
    caption: "Cambridge Institute of Technology. Campus building and landscaped entrance.",
  },
  {
    full: entrance.url,
    thumb: entranceThumb.url,
    title: "Campus entrance",
    caption: "Another view of the Cambridge Institute of Technology building.",
  },
  {
    full: stage.url,
    thumb: stageThumb.url,
    title: "Innovation stage",
    caption:
      "Existing indoor stage and seating in the campus innovation space. The pictured branding is not a GMF installation.",
  },
  {
    full: workspace.url,
    thumb: workspaceThumb.url,
    title: "Collaborative workspace",
    caption: "Shared tables and workspace in the existing campus interior.",
  },
  {
    full: lounge.url,
    thumb: loungeThumb.url,
    title: "Networking lounge",
    caption: "Lounge seating and informal conversation areas within the campus.",
  },
  {
    full: seating.url,
    thumb: seatingThumb.url,
    title: "Lounge seating",
    caption: "An additional view of existing seating and collaborative areas.",
  },
  {
    full: innovation.url,
    thumb: innovationThumb.url,
    title: "Innovation space",
    caption: "A wider view of the campus interior, shared tables and lounge.",
  },
  {
    full: seminar.url,
    thumb: seminarThumb.url,
    title: "Second-floor seminar hall",
    caption:
      "The existing second-floor seminar hall. This photograph does not establish an approved event capacity.",
  },
  {
    full: auditorium.url,
    thumb: auditorium.url,
    title: "Main auditorium",
    caption:
      "Existing Cambridge Institute of Technology main auditorium. GMF configuration and certified capacity require approval.",
  },
  {
    full: auditoriumStageView.url,
    thumb: auditoriumStageViewThumb.url,
    title: "Main auditorium: view from the stage",
    caption:
      "View from the stage towards the existing auditorium seating and central aisle. GMF configuration and certified capacity require approval.",
  },
] as const;
