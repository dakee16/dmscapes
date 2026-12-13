import Image from "next/image";
import Fx from "./Fx";

/** 03 · The questions: the rug film, the iMessage thread and the lock screen on one clock. SPEC §2.2. Markup from design-handoff/homepage-v26/reference/index.html. */
export default function Questions() {
  return (
    <>
      <section className="q-mv" id="how-it-works" aria-labelledby="qs-t">
        <div className="q-wrap q-mv__head">
          <h2 className="q-h2" id="qs-t">
            You got in. Now come the questions.
          </h2>
          <p className="q-lede">
            The acceptance letter answers one question and opens a dozen more.
            dormscape answers every one of them, in six steps.
          </p>
        </div>
        <figure className="q-mv__box" aria-describedby="mv-subs">
          <div className="q-mv__film">
            <video
              className="q-vid"
              data-src="/home/media/rugdoor.mp4"
              data-src-s="/home/media/rugdoor-720.mp4"
              data-poster="/home/media/rugdoor-p.webp"
              width="1080"
              height="1080"
              muted
              playsInline
              loop
              preload="none"
              aria-label="Move-in day without a plan: a rolled 9 by 12 foot rug jammed in a dorm room doorway."
            ></video>
            <div className="q-mv__title" aria-hidden="true">
              <p>
                <span className="l1">Move-in day.</span>
                <span className="l2">No plan.</span>
              </p>
            </div>
            <div className="q-mv__end" aria-hidden="true">
              <p>
                <span className="l1">Winging it gets returned.</span>
                <span className="l2">Planning fits.</span>
              </p>
            </div>
          </div>
          <div className="q-mv__scene">
            <Image
              src="/home/hills-photo-1400.webp"
              alt="Rolling green hills under a blue sky with big white clouds."
              className="q-mv__bg"
              width="1400"
              height="792"
              sizes="(max-width: 760px) 100vw, 50vw"
              data-par="0.07"
            />
            <div className="q-ip" aria-hidden="true">
              <i className="q-ip__k q-ip__k--act"></i>
              <i className="q-ip__k q-ip__k--up"></i>
              <i className="q-ip__k q-ip__k--dn"></i>
              <i className="q-ip__k q-ip__k--pw"></i>
              <div className="q-ip__bezel">
                <div className="q-ip__screen">
                  <div className="q-ip__sb">
                    <b className="q-ip__time">2:14</b>
                    <span className="q-ip__ic">
                      <svg className="q-ip__sig" viewBox="0 0 18 12">
                        <rect x="0" y="8" width="3" height="4" rx=".8" />
                        <rect x="5" y="5.5" width="3" height="6.5" rx=".8" />
                        <rect x="10" y="3" width="3" height="9" rx=".8" />
                        <rect x="15" y=".5" width="3" height="11.5" rx=".8" />
                      </svg>
                      <svg className="q-ip__wifi" viewBox="0 0 16 12">
                        <path d="M8 11.6 5.6 9.1a3.4 3.4 0 0 1 4.8 0zM3.3 6.8a6.6 6.6 0 0 1 9.4 0l-1.4 1.5a4.6 4.6 0 0 0-6.6 0zM1 4.5a9.9 9.9 0 0 1 14 0l-1.4 1.4a7.9 7.9 0 0 0-11.2 0z" />
                      </svg>
                      <svg className="q-ip__bat" viewBox="0 0 27 13">
                        <rect
                          x=".5"
                          y=".5"
                          width="23"
                          height="12"
                          rx="3.6"
                          fill="none"
                          stroke="currentColor"
                          strokeOpacity=".4"
                        />
                        <rect x="2" y="2" width="16" height="9" rx="2.2" />
                        <path
                          d="M25 4.4v4.2c.9-.3 1.5-1.1 1.5-2.1s-.6-1.8-1.5-2.1z"
                          fillOpacity=".45"
                        />
                      </svg>
                    </span>
                  </div>
                  <i className="q-ip__island"></i>
                  <div className="q-im">
                    <div className="q-im__nav">
                      <span className="q-im__back">
                        <svg viewBox="0 0 12 20">
                          <path d="M10 2 2 10l8 8" />
                        </svg>
                        12
                      </span>
                      <span className="q-im__who">
                        <span className="q-im__av">J</span>
                        <span className="q-im__nm">
                          Jake
                          <svg viewBox="0 0 8 12">
                            <path d="m2 2 4 4-4 4" />
                          </svg>
                        </span>
                      </span>
                      <svg className="q-im__vid" viewBox="0 0 28 18">
                        <rect x="1" y="1.5" width="18" height="15" rx="4" />
                        <path d="m20 7 7-4v12l-7-4z" />
                      </svg>
                    </div>
                    <div className="q-im__view">
                      <ol className="q-im__list">
                        <li className="q-im__day">
                          <b>Today</b> 2:14 PM
                        </li>
                        <li className="q-im__m q-im__m--in" data-s="0.9">
                          <span>rug come in?</span>
                        </li>
                        <li className="q-im__m q-im__m--out" data-s="1.8">
                          <span>got it. 9 by 12, was on sale</span>
                        </li>
                        <li className="q-im__m q-im__m--in" data-s="2.8">
                          <span>did you measure the room tho</span>
                        </li>
                        <li className="q-im__m q-im__m--out" data-s="3.8">
                          <span>it’s a rug. it’ll fit</span>
                        </li>
                        <li className="q-im__m q-im__m--in" data-s="5.0">
                          <span>send a pic</span>
                        </li>
                        <li className="q-im__m q-im__m--out" data-s="6.0">
                          <span>it won’t go through the door</span>
                        </li>
                        <li className="q-im__m q-im__m--in" data-s="7.0">
                          <span>the DOOR??</span>
                        </li>
                        <li className="q-im__m q-im__m--out" data-s="8.0">
                          <span>returning it tomorrow</span>
                        </li>
                        <li className="q-im__m q-im__m--in" data-s="9.0">
                          <span>next time we plan it first</span>
                        </li>
                        <li className="q-im__dl">Delivered</li>
                        <li className="q-im__ty">
                          <i></i>
                          <i></i>
                          <i></i>
                        </li>
                      </ol>
                    </div>
                    <div className="q-im__bar">
                      <span className="q-im__plus">
                        <svg viewBox="0 0 16 16">
                          <path d="M8 3v10M3 8h10" />
                        </svg>
                      </span>
                      <span className="q-im__field">
                        iMessage
                        <svg viewBox="0 0 16 22">
                          <rect x="5" y="1.5" width="6" height="12" rx="3" />
                          <path d="M2.5 10.5a5.5 5.5 0 0 0 11 0M8 16v4" />
                        </svg>
                      </span>
                    </div>
                  </div>
                  <div className="q-ip__lock">
                    <Image
                      src="/home/lock-night-600.webp"
                      alt="A phone lock screen at night"
                      width="600"
                      height="1232"
                      sizes="300px"
                    />
                    <p className="q-ip__date">Friday, August 14</p>
                    <p className="q-ip__big">2:31</p>
                    <ol className="q-ip__nts">
                      <li className="q-nt" data-k="5">
                        <div className="q-nt__in">
                          <span className="q-nt__i q-nt__i--ds">
                            <svg viewBox="250 360 500 500">
                              <path
                                d="M401.5,791.9C369.4,787.3 343.4,765.3 332.6,733.7L329.5,724.5L329.5,672.5C329.5,617.4 329.6,615.8 334.6,595.6C356.9,505.3 439.9,437.2 541.2,426.1C553.7,424.7 586.2,424.7 598.8,426.1C614.6,427.8 637.2,432.7 652.3,437.8L666.5,442.5L666.8,617.8L667.0,793.0L537.3,792.9C465.9,792.8 404.8,792.4 401.5,791.9ZM570.0,612.5L570.0,508.0L523.0,508.0L476.0,508.0L476.0,558.0L476.0,608.0L436.5,608.0L397.0,608.0L397.0,662.5L397.0,717.0L483.5,717.0L570.0,717.0L570.0,612.5ZM659.0,427.9C639.2,420.7 611.1,414.7 592.0,413.5C586.8,413.2 579.7,412.7 576.2,412.4L570.0,411.8L570.0,335.1L570.0,258.4L616.4,239.6C641.9,229.3 663.7,220.6 664.9,220.3L667.0,219.8L667.0,324.9C667.0,408.3 666.7,430.0 665.8,429.9C665.1,429.9 662.0,429.0 659.0,427.9Z"
                                fill="#fff"
                              />
                              <path
                                d="M397,608H476V508H570V717H397Z"
                                fill="#16161d"
                              />
                            </svg>
                          </span>
                          <b>Room planned</b>
                          <time>now</time>
                          <p>
                            13 pieces · $642 of $650. Cooper joined your room.
                          </p>
                        </div>
                      </li>
                      <li className="q-nt" data-k="4">
                        <div className="q-nt__in">
                          <span className="q-nt__i q-nt__i--ds">
                            <svg viewBox="250 360 500 500">
                              <path
                                d="M401.5,791.9C369.4,787.3 343.4,765.3 332.6,733.7L329.5,724.5L329.5,672.5C329.5,617.4 329.6,615.8 334.6,595.6C356.9,505.3 439.9,437.2 541.2,426.1C553.7,424.7 586.2,424.7 598.8,426.1C614.6,427.8 637.2,432.7 652.3,437.8L666.5,442.5L666.8,617.8L667.0,793.0L537.3,792.9C465.9,792.8 404.8,792.4 401.5,791.9ZM570.0,612.5L570.0,508.0L523.0,508.0L476.0,508.0L476.0,558.0L476.0,608.0L436.5,608.0L397.0,608.0L397.0,662.5L397.0,717.0L483.5,717.0L570.0,717.0L570.0,612.5ZM659.0,427.9C639.2,420.7 611.1,414.7 592.0,413.5C586.8,413.2 579.7,412.7 576.2,412.4L570.0,411.8L570.0,335.1L570.0,258.4L616.4,239.6C641.9,229.3 663.7,220.6 664.9,220.3L667.0,219.8L667.0,324.9C667.0,408.3 666.7,430.0 665.8,429.9C665.1,429.9 662.0,429.0 659.0,427.9Z"
                                fill="#fff"
                              />
                              <path
                                d="M397,608H476V508H570V717H397Z"
                                fill="#16161d"
                              />
                            </svg>
                          </span>
                          <b>Your room, to the inch</b>
                          <time>now</time>
                          <p>
                            Geary double · 14′11″ × 12′5″. The 9′ × 12′ rug
                            won’t fit. The 4′ × 6′ does.
                          </p>
                        </div>
                      </li>
                      <li className="q-nt" data-k="3">
                        <div className="q-nt__in">
                          <span className="q-nt__i q-nt__i--msg">
                            <svg viewBox="0 0 24 24">
                              <path
                                d="M12 4.5c-4.9 0-8.6 3.1-8.6 7.1 0 2.3 1.2 4.3 3.2 5.6-.2 1.2-.9 2.4-1.9 3.2 2 .1 3.7-.6 4.9-1.6.8.2 1.6.3 2.4.3 4.9 0 8.6-3.1 8.6-7.1S16.9 4.5 12 4.5z"
                                fill="#fff"
                              />
                            </svg>
                          </span>
                          <b>Cooper</b>
                          <time>now</time>
                          <p>who’s bringing the mini fridge?</p>
                        </div>
                      </li>
                      <li className="q-nt" data-k="2">
                        <div className="q-nt__in">
                          <span className="q-nt__i q-nt__i--mail">
                            <svg viewBox="0 0 24 24">
                              <rect
                                x="3.5"
                                y="6"
                                width="17"
                                height="12.5"
                                rx="2"
                                fill="#fff"
                              />
                              <path
                                d="M4.2 7 12 13l7.8-6"
                                fill="none"
                                stroke="#1d7ef7"
                                strokeWidth="1.6"
                              />
                            </svg>
                          </span>
                          <b>Summer job</b>
                          <time>now</time>
                          <p>
                            Can you cover Saturday? It’s your last week before
                            move-in.
                          </p>
                        </div>
                      </li>
                      <li className="q-nt" data-k="1">
                        <div className="q-nt__in">
                          <span className="q-nt__i q-nt__i--msg">
                            <svg viewBox="0 0 24 24">
                              <path
                                d="M12 4.5c-4.9 0-8.6 3.1-8.6 7.1 0 2.3 1.2 4.3 3.2 5.6-.2 1.2-.9 2.4-1.9 3.2 2 .1 3.7-.6 4.9-1.6.8.2 1.6.3 2.4.3 4.9 0 8.6-3.1 8.6-7.1S16.9 4.5 12 4.5z"
                                fill="#fff"
                              />
                            </svg>
                          </span>
                          <b>Mom</b>
                          <time>now</time>
                          <p>
                            how big is your room?? measure before you buy
                            anything
                          </p>
                        </div>
                      </li>
                      <li className="q-nt" data-k="0">
                        <div className="q-nt__in">
                          <span className="q-nt__i q-nt__i--house">
                            <svg viewBox="0 0 24 24">
                              <path
                                d="M3.5 10.2 12 4l8.5 6.2M5.5 9v10.5h13V9M10 19.5v-5h4v5"
                                fill="none"
                                stroke="#fff"
                                strokeWidth="1.9"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                          <b>Housing & Residence Life</b>
                          <time>now</time>
                          <p>
                            Your room assignment is posted: Geary Hall, double
                            room.
                          </p>
                        </div>
                      </li>
                    </ol>
                    <span className="q-ip__lb q-ip__lb--l">
                      <svg viewBox="0 0 24 24">
                        <path d="M9 3h6l-1 6h-4zM10 9h4v11a2 2 0 0 1-4 0z" />
                      </svg>
                    </span>
                    <span className="q-ip__lb q-ip__lb--r">
                      <svg viewBox="0 0 24 24">
                        <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
                        <circle cx="12" cy="13" r="3.4" />
                      </svg>
                    </span>
                  </div>
                  <i className="q-ip__home"></i>
                  <i className="q-ip__glare"></i>
                </div>
              </div>
            </div>
          </div>
          <ol className="q-sr" id="mv-subs">
            <li>Jake: rug come in?</li>
            <li>Cooper: got it. 9 by 12, was on sale</li>
            <li>Jake: did you measure the room tho</li>
            <li>Cooper: it’s a rug. it’ll fit</li>
            <li>Jake: send a pic</li>
            <li>Cooper: it won’t go through the door</li>
            <li>Jake: the DOOR??</li>
            <li>Cooper: returning it tomorrow</li>
            <li>Jake: next time we plan it first</li>
            <li>
              Notification, Housing & Residence Life: Your room assignment is
              posted: Geary Hall, double room.
            </li>
            <li>
              Notification, Mom: how big is your room?? measure before you buy
              anything
            </li>
            <li>
              Notification, Summer job: Can you cover Saturday? It’s your last
              week before move-in.
            </li>
            <li>Notification, Cooper: who’s bringing the mini fridge?</li>
            <li>
              Notification, Your room, to the inch: Geary double · 14′11″ ×
              12′5″. The 9′ × 12′ rug won’t fit. The 4′ × 6′ does.
            </li>
            <li>
              Notification, Room planned: 13 pieces · $642 of $650. Cooper
              joined your room.
            </li>
          </ol>
        </figure>
        <Fx name="questions" />
      </section>
    </>
  );
}
