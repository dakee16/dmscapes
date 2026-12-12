"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CollegeSearch from "@/components/planner/CollegeSearch";
import { searchSchools } from "@/lib/schools";
import type { SchoolSummary } from "@/lib/types";
import { replyToAgent } from "@/lib/webmcp";

/**
 * Hero search: pick a college and land on /plan with its dorm list open
 * (the existing ?school= deep link), dressed as the v26 hero's search pill.
 */
export default function HomeSearch() {
  const router = useRouter();
  const [picked, setPicked] = useState<SchoolSummary | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("college-search") as HTMLInputElement | null;
    const text = input?.value.trim() ?? "";
    const school = picked && picked.name === text ? picked : text ? searchSchools(text)[0] : undefined;
    replyToAgent(e, school ? `Opened the dormscape planner for ${school.name}.` : "No college matched, so the planner opened on its college list.");
    router.push(school ? `/plan?school=${encodeURIComponent(school.id)}` : "/plan");
  }

  return (
    <form
      className="dh-search"
      role="search"
      onSubmit={submit}
      toolname="plan_dorm_room"
      tooldescription="Open the free dormscape dorm room planner on a college, with its residence halls and real room dimensions ready to plan."
      toolautosubmit=""
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b655c" strokeWidth="2" strokeLinecap="round" style={{ flex: "none" }}>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <div className="dh-field">
        <CollegeSearch
          selectedName={null}
          onSelect={setPicked}
          onNoMatches={() => router.push("/add-school")}
          placeholder="Search your college"
        />
      </div>
      <button type="submit" className="dh-go" aria-label="Plan my dorm free">
        <span className="dh-go-label">Plan my dorm free</span>
        <span className="dh-go-ico">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16130f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </button>
    </form>
  );
}
