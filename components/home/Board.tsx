import type { CSSProperties } from "react";
import Image from "next/image";
import Fx from "./Fx";

/** 01b · Board: three looping screens (Hall Finder, plan with your roommate, room in 3D). SPEC §2.2. Markup from design-handoff/homepage-v26/reference/index.html. */
export default function Board({ halls }: { halls: number }) {
  return (
    <>
      <section className="pg-board" aria-label="Three dormscape screens">
        <div className="q-wrap q-hb__boardw">
          <div className="q-hb__board">
            <div
              className="q-hb__frames"
              tabIndex={0}
              role="region"
              aria-label="Three dormscape screens: Hall Finder, planning with your roommate, your room in 3D"
            >
              <figure className="q-hb__frame" data-w="960" data-h="960">
                <figcaption>
                  <span>Hall Finder</span>
                  <b>960</b>
                </figcaption>
                <div
                  className="q-hb__shot q-hb__shot--hf"
                  role="img"
                  aria-label="Hall Finder at Penn State: you add the places you go and their days, filter the halls, see the walks on the map and rank the halls; the top pick is free, full rankings come with Plus"
                >
                  <div className="q-hfa" aria-hidden="true" data-n={halls}>
                    <div className="q-hfa__bar">
                      <b className="q-hfa__logo">
                        dormscape<i></i>
                      </b>
                      <span className="q-hfa__crumb">
                        Colleges / Penn State
                      </span>
                    </div>
                    <div className="q-hfa__l">
                      <p className="q-hfa__eb">Penn State · Hall Finder</p>
                      <p className="q-hfa__h">
                        <b>Find your hall</b>
                        <em>by your classes.</em>
                      </p>
                      <p className="q-hfa__lab">Your places</p>
                      <ol className="q-hfa__places">
                        <li>
                          <i>1</i>
                          <b>Forum Building</b>
                          <span className="q-hfa__days">
                            <s className="d">M</s>
                            <s>T</s>
                            <s className="d">W</s>
                            <s>Th</s>
                            <s className="d">F</s>
                          </span>
                        </li>
                        <li>
                          <i>2</i>
                          <b>Library</b>
                          <span className="q-hfa__days">
                            <s>M</s>
                            <s className="d">T</s>
                            <s>W</s>
                            <s className="d">Th</s>
                            <s>F</s>
                          </span>
                        </li>
                        <li>
                          <i>3</i>
                          <b>Gym</b>
                          <span className="q-hfa__days">
                            <s className="d">M</s>
                            <s>T</s>
                            <s className="d">W</s>
                            <s>Th</s>
                            <s>F</s>
                          </span>
                        </li>
                      </ol>
                      <p className="q-hfa__lab">Only show</p>
                      <p className="q-hfa__chips">
                        <span>First-year halls</span>
                        <span>Has AC</span>
                        <span>Doubles</span>
                      </p>
                      <p className="q-hfa__go">
                        <span>Rank my halls</span>
                        <i>→</i>
                      </p>
                    </div>
                    <div className="q-hfa__map">
                      <svg
                        className="q-hfa__svg"
                        viewBox="0 0 220 420"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                      >
                        <rect className="hf-bg" width="220" height="420" />
                        <g className="hf-bl">
                          <rect
                            x="20.4"
                            y="21.1"
                            width="12.4"
                            height="15.6"
                            rx="2"
                          />
                          <rect
                            x="8.8"
                            y="22.4"
                            width="12.7"
                            height="16.0"
                            rx="2"
                          />
                          <rect
                            x="7.4"
                            y="14.9"
                            width="13.4"
                            height="18.8"
                            rx="2"
                          />
                          <rect
                            x="18.1"
                            y="67.7"
                            width="10.5"
                            height="26.3"
                            rx="2"
                          />
                          <rect
                            x="14.3"
                            y="89.5"
                            width="15.3"
                            height="29.8"
                            rx="2"
                          />
                          <rect
                            x="15.1"
                            y="69.6"
                            width="10.9"
                            height="8.3"
                            rx="2"
                          />
                          <rect
                            x="6.5"
                            y="171.3"
                            width="11.0"
                            height="13.5"
                            rx="2"
                          />
                          <rect
                            x="14.1"
                            y="172.2"
                            width="12.4"
                            height="27.0"
                            rx="2"
                          />
                          <rect
                            x="13.0"
                            y="158.5"
                            width="12.7"
                            height="23.0"
                            rx="2"
                          />
                          <rect
                            x="16.6"
                            y="252.5"
                            width="15.4"
                            height="30.5"
                            rx="2"
                          />
                          <rect
                            x="10.7"
                            y="229.8"
                            width="11.7"
                            height="13.2"
                            rx="2"
                          />
                          <rect
                            x="17.7"
                            y="245.7"
                            width="14.1"
                            height="17.0"
                            rx="2"
                          />
                          <rect
                            x="6.0"
                            y="314.6"
                            width="15.2"
                            height="27.1"
                            rx="2"
                          />
                          <rect
                            x="18.8"
                            y="325.6"
                            width="14.9"
                            height="18.6"
                            rx="2"
                          />
                          <rect
                            x="19.7"
                            y="318.3"
                            width="10.4"
                            height="22.2"
                            rx="2"
                          />
                          <rect
                            x="22.9"
                            y="400.0"
                            width="10.5"
                            height="9.5"
                            rx="2"
                          />
                          <rect
                            x="7.8"
                            y="387.1"
                            width="10.6"
                            height="9.1"
                            rx="2"
                          />
                          <rect
                            x="13.7"
                            y="394.6"
                            width="14.3"
                            height="8.8"
                            rx="2"
                          />
                          <rect
                            x="50.6"
                            y="25.3"
                            width="13.1"
                            height="18.0"
                            rx="2"
                          />
                          <rect
                            x="53.7"
                            y="15.2"
                            width="11.9"
                            height="13.7"
                            rx="2"
                          />
                          <rect
                            x="52.7"
                            y="31.7"
                            width="25.9"
                            height="18.9"
                            rx="2"
                          />
                          <rect
                            x="75.5"
                            y="98.8"
                            width="13.5"
                            height="16.9"
                            rx="2"
                          />
                          <rect
                            x="53.8"
                            y="75.7"
                            width="11.6"
                            height="30.4"
                            rx="2"
                          />
                          <rect
                            x="53.5"
                            y="69.9"
                            width="22.7"
                            height="15.4"
                            rx="2"
                          />
                          <rect
                            x="54.9"
                            y="174.2"
                            width="11.5"
                            height="21.2"
                            rx="2"
                          />
                          <rect
                            x="76.6"
                            y="170.1"
                            width="16.1"
                            height="18.2"
                            rx="2"
                          />
                          <rect
                            x="51.2"
                            y="152.2"
                            width="19.4"
                            height="27.6"
                            rx="2"
                          />
                          <rect
                            x="51.8"
                            y="233.9"
                            width="24.9"
                            height="26.5"
                            rx="2"
                          />
                          <rect
                            x="51.1"
                            y="262.8"
                            width="22.1"
                            height="29.3"
                            rx="2"
                          />
                          <rect
                            x="55.9"
                            y="230.8"
                            width="24.5"
                            height="21.6"
                            rx="2"
                          />
                          <rect
                            x="54.9"
                            y="332.9"
                            width="10.6"
                            height="29.8"
                            rx="2"
                          />
                          <rect
                            x="66.2"
                            y="318.1"
                            width="14.2"
                            height="26.6"
                            rx="2"
                          />
                          <rect
                            x="48.4"
                            y="316.0"
                            width="12.9"
                            height="24.3"
                            rx="2"
                          />
                          <rect
                            x="63.7"
                            y="390.5"
                            width="19.2"
                            height="11.9"
                            rx="2"
                          />
                          <rect
                            x="46.4"
                            y="391.1"
                            width="25.0"
                            height="8.9"
                            rx="2"
                          />
                          <rect
                            x="51.4"
                            y="393.3"
                            width="17.3"
                            height="8.3"
                            rx="2"
                          />
                          <rect
                            x="116.4"
                            y="40.0"
                            width="19.4"
                            height="9.8"
                            rx="2"
                          />
                          <rect
                            x="121.2"
                            y="24.2"
                            width="26.1"
                            height="16.9"
                            rx="2"
                          />
                          <rect
                            x="106.6"
                            y="42.0"
                            width="12.3"
                            height="8.5"
                            rx="2"
                          />
                          <rect
                            x="106.6"
                            y="90.3"
                            width="21.5"
                            height="29.8"
                            rx="2"
                          />
                          <rect
                            x="115.6"
                            y="109.5"
                            width="17.9"
                            height="24.5"
                            rx="2"
                          />
                          <rect
                            x="133.1"
                            y="108.9"
                            width="11.2"
                            height="20.3"
                            rx="2"
                          />
                          <rect
                            x="126.6"
                            y="186.3"
                            width="22.1"
                            height="23.9"
                            rx="2"
                          />
                          <rect
                            x="135.0"
                            y="184.8"
                            width="15.8"
                            height="23.5"
                            rx="2"
                          />
                          <rect
                            x="132.9"
                            y="170.1"
                            width="16.8"
                            height="25.9"
                            rx="2"
                          />
                          <rect
                            x="122.2"
                            y="257.3"
                            width="20.2"
                            height="16.6"
                            rx="2"
                          />
                          <rect
                            x="142.4"
                            y="266.1"
                            width="11.3"
                            height="22.5"
                            rx="2"
                          />
                          <rect
                            x="125.2"
                            y="255.8"
                            width="21.9"
                            height="16.8"
                            rx="2"
                          />
                          <rect
                            x="108.6"
                            y="336.8"
                            width="17.2"
                            height="26.9"
                            rx="2"
                          />
                          <rect
                            x="124.0"
                            y="316.7"
                            width="10.5"
                            height="21.6"
                            rx="2"
                          />
                          <rect
                            x="122.3"
                            y="350.9"
                            width="21.5"
                            height="19.2"
                            rx="2"
                          />
                          <rect
                            x="116.2"
                            y="399.5"
                            width="14.2"
                            height="8.1"
                            rx="2"
                          />
                          <rect
                            x="137.4"
                            y="398.7"
                            width="13.3"
                            height="8.8"
                            rx="2"
                          />
                          <rect
                            x="116.1"
                            y="396.6"
                            width="17.2"
                            height="12.1"
                            rx="2"
                          />
                          <rect
                            x="194.0"
                            y="37.2"
                            width="13.3"
                            height="13.9"
                            rx="2"
                          />
                          <rect
                            x="179.7"
                            y="17.0"
                            width="24.4"
                            height="13.2"
                            rx="2"
                          />
                          <rect
                            x="195.9"
                            y="34.2"
                            width="12.2"
                            height="14.8"
                            rx="2"
                          />
                          <rect
                            x="173.3"
                            y="72.5"
                            width="21.7"
                            height="29.5"
                            rx="2"
                          />
                          <rect
                            x="172.6"
                            y="88.3"
                            width="17.4"
                            height="14.2"
                            rx="2"
                          />
                          <rect
                            x="174.7"
                            y="107.0"
                            width="20.3"
                            height="19.2"
                            rx="2"
                          />
                          <rect
                            x="167.6"
                            y="147.6"
                            width="26.1"
                            height="18.2"
                            rx="2"
                          />
                          <rect
                            x="182.8"
                            y="179.7"
                            width="24.3"
                            height="8.9"
                            rx="2"
                          />
                          <rect
                            x="166.6"
                            y="151.7"
                            width="15.1"
                            height="25.9"
                            rx="2"
                          />
                          <rect
                            x="191.3"
                            y="240.1"
                            width="17.5"
                            height="8.6"
                            rx="2"
                          />
                          <rect
                            x="188.5"
                            y="252.3"
                            width="12.3"
                            height="9.1"
                            rx="2"
                          />
                          <rect
                            x="188.3"
                            y="269.3"
                            width="20.3"
                            height="22.8"
                            rx="2"
                          />
                          <rect
                            x="178.7"
                            y="315.9"
                            width="21.2"
                            height="12.5"
                            rx="2"
                          />
                          <rect
                            x="193.0"
                            y="314.8"
                            width="10.2"
                            height="18.7"
                            rx="2"
                          />
                          <rect
                            x="189.4"
                            y="333.2"
                            width="14.5"
                            height="15.8"
                            rx="2"
                          />
                          <rect
                            x="177.0"
                            y="399.1"
                            width="20.1"
                            height="11.5"
                            rx="2"
                          />
                          <rect
                            x="187.6"
                            y="400.2"
                            width="24.9"
                            height="8.4"
                            rx="2"
                          />
                          <rect
                            x="188.4"
                            y="402.3"
                            width="12.1"
                            height="10.1"
                            rx="2"
                          />
                        </g>
                        <rect
                          className="hf-park"
                          x="106"
                          y="226"
                          width="48"
                          height="68"
                          rx="5"
                        />
                        <line
                          className="hf-st"
                          x1="40"
                          y1="0"
                          x2="40"
                          y2="420"
                        />
                        <line
                          className="hf-st"
                          x1="100"
                          y1="0"
                          x2="100"
                          y2="420"
                        />
                        <line
                          className="hf-st"
                          x1="160"
                          y1="0"
                          x2="160"
                          y2="420"
                        />
                        <line
                          className="hf-st"
                          x1="0"
                          y1="60"
                          x2="220"
                          y2="60"
                        />
                        <line
                          className="hf-st"
                          x1="0"
                          y1="140"
                          x2="220"
                          y2="140"
                        />
                        <line
                          className="hf-st"
                          x1="0"
                          y1="220"
                          x2="220"
                          y2="220"
                        />
                        <line
                          className="hf-st"
                          x1="0"
                          y1="300"
                          x2="220"
                          y2="300"
                        />
                        <line
                          className="hf-st"
                          x1="0"
                          y1="380"
                          x2="220"
                          y2="380"
                        />
                        <path
                          className="hf-road"
                          d="M-10 262 C 60 236, 140 214, 230 168"
                        />
                        <g className="hf-rings" transform="translate(130 118)">
                          <circle r="26" />
                          <circle r="44" />
                        </g>
                        <g className="hf-rts">
                          <path
                            className="hf-rt hf-rt--top"
                            pathLength="1"
                            d="M112 178 H100 V140 H130 V118"
                          />
                          <path
                            className="hf-rt hf-rt--top"
                            pathLength="1"
                            d="M112 178 V220 H70 V252"
                          />
                          <path
                            className="hf-rt hf-rt--top"
                            pathLength="1"
                            d="M112 178 V220 H160 V300 H176 V330"
                          />
                          <path
                            className="hf-rt"
                            pathLength="1"
                            d="M22 30 V60 H130 V118"
                          />
                          <path
                            className="hf-rt"
                            pathLength="1"
                            d="M196 394 V380 H160 V330 H176"
                          />
                        </g>
                        <g className="hf-hs">
                          <circle className="hf-h" cx="22" cy="30" r="4.6" />
                          <circle className="hf-h f1" cx="58" cy="24" r="4.6" />
                          <circle className="hf-h" cx="128" cy="34" r="4.6" />
                          <circle
                            className="hf-h f2"
                            cx="188"
                            cy="40"
                            r="4.6"
                          />
                          <circle className="hf-h f2" cx="20" cy="96" r="4.6" />
                          <circle className="hf-h" cx="70" cy="100" r="4.6" />
                          <circle
                            className="hf-h f1"
                            cx="140"
                            cy="92"
                            r="4.6"
                          />
                          <circle className="hf-h" cx="196" cy="108" r="4.6" />
                          <circle
                            className="hf-h f1"
                            cx="24"
                            cy="176"
                            r="4.6"
                          />
                          <circle className="hf-h" cx="60" cy="186" r="4.6" />
                          <circle
                            className="hf-h top"
                            cx="112"
                            cy="178"
                            r="4.6"
                          />
                          <circle
                            className="hf-h f2"
                            cx="186"
                            cy="172"
                            r="4.6"
                          />
                          <circle className="hf-h" cx="30" cy="246" r="4.6" />
                          <circle
                            className="hf-h f1"
                            cx="126"
                            cy="262"
                            r="4.6"
                          />
                          <circle className="hf-h" cx="194" cy="232" r="4.6" />
                          <circle
                            className="hf-h f2"
                            cx="20"
                            cy="330"
                            r="4.6"
                          />
                          <circle className="hf-h" cx="76" cy="322" r="4.6" />
                          <circle
                            className="hf-h f1"
                            cx="124"
                            cy="346"
                            r="4.6"
                          />
                          <circle className="hf-h" cx="196" cy="394" r="4.6" />
                          <circle
                            className="hf-h f1"
                            cx="56"
                            cy="398"
                            r="4.6"
                          />
                          <circle
                            className="hf-h f2"
                            cx="150"
                            cy="402"
                            r="4.6"
                          />
                          <circle className="hf-h" cx="88" cy="40" r="4.6" />
                        </g>
                        <circle className="hf-halo" cx="112" cy="178" r="11" />
                        <g className="hf-pins">
                          <g className="hf-pin" transform="translate(130 118)">
                            <g className="hf-pin__in">
                              <circle r="12" />
                              <text y="4.2">1</text>
                            </g>
                          </g>
                          <g className="hf-pin" transform="translate(70 252)">
                            <g className="hf-pin__in">
                              <circle r="12" />
                              <text y="4.2">2</text>
                            </g>
                          </g>
                          <g className="hf-pin" transform="translate(176 330)">
                            <g className="hf-pin__in">
                              <circle r="12" />
                              <text y="4.2">3</text>
                            </g>
                          </g>
                        </g>
                      </svg>
                      <p className="q-hfa__leg">
                        <i></i>Your places<i className="h"></i>Halls
                      </p>
                    </div>
                    <div className="q-hfa__res">
                      <p className="q-hfa__rh">
                        <b>Your halls, ranked</b>
                        <span>
                          <b className="q-hfa__cnt">{halls}</b> halls · by
                          weekly walk
                        </span>
                      </p>
                      <ol className="q-hfa__rows">
                        <li className="top">
                          <i>1</i>
                          <span
                            className="sk"
                            style={{ "--w": "62%" } as CSSProperties}
                          ></span>
                          <em>Top pick · free</em>
                        </li>
                        <li>
                          <i>2</i>
                          <span
                            className="sk"
                            style={{ "--w": "74%" } as CSSProperties}
                          ></span>
                          <u>Plus</u>
                        </li>
                        <li>
                          <i>3</i>
                          <span
                            className="sk"
                            style={{ "--w": "58%" } as CSSProperties}
                          ></span>
                          <u>Plus</u>
                        </li>
                        <li>
                          <i>4</i>
                          <span
                            className="sk"
                            style={{ "--w": "68%" } as CSSProperties}
                          ></span>
                          <u>Plus</u>
                        </li>
                        <li>
                          <i>5</i>
                          <span
                            className="sk"
                            style={{ "--w": "52%" } as CSSProperties}
                          ></span>
                          <u>Plus</u>
                        </li>
                      </ol>
                    </div>
                    <span className="q-hfa__cur">
                      <svg viewBox="0 0 22 22">
                        <path d="M3 2L3 19L7.6 14.9L10.6 21.2L13.4 20L10.5 13.8L16.6 13.7Z" />
                      </svg>
                    </span>
                  </div>
                </div>
              </figure>
              <figure
                className="q-hb__frame q-hb__frame--mid"
                data-w="1000"
                data-h="583"
              >
                <figcaption>
                  <span>Plan with your roommate</span>
                  <b>1000</b>
                </figcaption>
                <div
                  className="q-hb__shot q-hb__shot--room"
                  role="img"
                  aria-label="Jake and Cooper plan the Geary Hall double together in 3D: their cursors move the bean bag and the rug, and each piece is tagged with its owner"
                >
                  <div className="q-hb__room" data-anim="">
                    <div className="hh-view">
                      <span className="hh-ly hh-lyRoom">
                        <Image
                          src="/home/hero-room-v6-1200.webp"
                          fill
                          sizes="(max-width: 640px) 100vw, 34vw"
                          alt=""
                        />
                      </span>
                      <span className="hh-ly hh-lyRug">
                        <Image
                          src="/home/hero-rug-v3.webp"
                          fill
                          sizes="(max-width: 640px) 100vw, 34vw"
                          alt=""
                        />
                      </span>
                      <span className="hh-ly hh-lyOcc">
                        <Image
                          src="/home/hero-occluder-v6.webp"
                          fill
                          sizes="(max-width: 640px) 100vw, 34vw"
                          alt=""
                        />
                      </span>
                      <span className="hh-ly hh-lyBean">
                        <Image
                          src="/home/hero-bean-v3.webp"
                          fill
                          sizes="(max-width: 640px) 100vw, 34vw"
                          alt=""
                        />
                      </span>
                      <svg
                        className="hh-dims"
                        viewBox="0 0 1000 583.333"
                        preserveAspectRatio="xMidYMid meet"
                      >
                        <line
                          className="hh-dl hh-dlF"
                          pathLength="1"
                          x1="418.25"
                          y1="291.13"
                          x2="580.24"
                          y2="311.9"
                        ></line>
                        <line
                          className="hh-dl hh-dlR"
                          pathLength="1"
                          x1="401.62"
                          y1="298.8"
                          x2="370.91"
                          y2="381.55"
                        ></line>
                        <line
                          className="hh-tk hh-tkF"
                          x1="419.89"
                          y1="286.51"
                          x2="416.59"
                          y2="295.8"
                        ></line>
                        <line
                          className="hh-tk hh-tkF"
                          x1="581.04"
                          y1="307.06"
                          x2="579.43"
                          y2="316.8"
                        ></line>
                        <line
                          className="hh-tk hh-tkR"
                          x1="394.99"
                          y1="297.94"
                          x2="408.26"
                          y2="299.66"
                        ></line>
                        <line
                          className="hh-tk hh-tkR"
                          x1="363.7"
                          y1="380.52"
                          x2="378.15"
                          y2="382.58"
                        ></line>
                      </svg>
                      <span
                        className="hh-at"
                        style={{ left: "50.4%", top: "47.8%" }}
                      >
                        <span className="hh-dlbl hh-popDf">6′0″</span>
                      </span>
                      <span
                        className="hh-at"
                        style={{ left: "34.7%", top: "57%" }}
                      >
                        <span className="hh-dlbl hh-popDr">4′0″</span>
                      </span>
                      <span
                        className="hh-at"
                        style={{ left: "40.5%", top: "39%" }}
                      >
                        <span className="hh-otag hh-otagJ hh-popBedA">
                          <i></i>Jake's
                        </span>
                      </span>
                      <span
                        className="hh-at"
                        style={{ left: "41.5%", top: "70%" }}
                      >
                        <span className="hh-otag hh-otagC hh-popBedB">
                          <i></i>Cooper's
                        </span>
                      </span>
                      <span
                        className="hh-at"
                        style={{ left: "52.5%", top: "55.5%" }}
                      >
                        <span className="hh-otag hh-otagS hh-popRug">
                          <i></i>Shared
                        </span>
                      </span>
                      <span
                        className="hh-at"
                        style={{ left: "55.3%", top: "33%" }}
                      >
                        <span className="hh-otag hh-otagC hh-popBean">
                          <i></i>Cooper's
                        </span>
                      </span>
                      <div className="hh-toastAt">
                        <div className="hh-toast">
                          <span className="hh-toastTick">
                            <svg
                              width="11"
                              height="11"
                              viewBox="0 0 12 10"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M1 5l3.5 3.5L11 1"></path>
                            </svg>
                          </span>
                          Saved as you go
                        </div>
                      </div>
                      <div className="hh-cur hh-curJ">
                        <div className="hh-curIn">
                          <svg className="hh-arrow" viewBox="0 0 22 22">
                            <path
                              d="M3 2L3 19L7.6 14.9L10.6 21.2L13.4 20L10.5 13.8L16.6 13.7Z"
                              fill="#2449ff"
                              stroke="#fff"
                              strokeWidth="1.5"
                              strokeLinejoin="round"
                            ></path>
                          </svg>
                          <span className="hh-cname">
                            Jake
                            <span className="hh-bars">
                              <b></b>
                              <b></b>
                              <b></b>
                            </span>
                          </span>
                          <span className="hh-cap hh-capJ1">
                            Love it. Rug next.
                          </span>
                          <span className="hh-cap hh-capJ2">
                            Done. Split the cart?
                          </span>
                        </div>
                      </div>
                      <div className="hh-cur hh-curC">
                        <div className="hh-curIn">
                          <svg className="hh-arrow" viewBox="0 0 22 22">
                            <path
                              d="M3 2L3 19L7.6 14.9L10.6 21.2L13.4 20L10.5 13.8L16.6 13.7Z"
                              fill="#c0186f"
                              stroke="#fff"
                              strokeWidth="1.5"
                              strokeLinejoin="round"
                            ></path>
                          </svg>
                          <span className="hh-cname">
                            Cooper
                            <span className="hh-bars">
                              <b></b>
                              <b></b>
                              <b></b>
                            </span>
                          </span>
                          <span className="hh-cap hh-capC1">
                            Bean bag under the window?
                          </span>
                          <span className="hh-cap hh-capC2">
                            Four by six. It fits.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </figure>
              <figure className="q-hb__frame" data-w="1120" data-h="840">
                <figcaption>
                  <span>Room in 3D</span>
                  <b>1120</b>
                </figcaption>
                <div className="q-hb__shot q-hb__shot--b3">
                  <Image
                    src="/home/media/build3d-p.webp"
                    alt="The Geary Hall double building itself in dormscape's 3D view, every piece placed"
                    width="1120"
                    height="840"
                    sizes="(max-width: 640px) 100vw, 34vw"
                  />
                  <video
                    muted
                    playsInline
                    loop
                    preload="none"
                    data-src="/home/media/build3d.mp4"
                    aria-hidden="true"
                  ></video>
                </div>
              </figure>
            </div>
            <div className="q-hb__pick" aria-hidden="true">
              <i className="k tl"></i>
              <i className="k tr"></i>
              <i className="k bl"></i>
              <i className="k br"></i>
            </div>
          </div>
        </div>
        <Fx name="board" />
      </section>
    </>
  );
}
