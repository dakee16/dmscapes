import type { CSSProperties } from "react";
import Fx from "./Fx";

/**
 * 08 · Founder's note (SPEC §2.6): the portrait (design-handoff/homepage-v26/founder) draws itself stroke by
 * stroke once it is 40% in view (HomeEffects adds .is-js / .is-drawn); still motion shows it drawn.
 */
export default function Founder() {
  return (
    <section className="q-founder q-fd" aria-labelledby="founder-t">
      <div className="q-wrap q-fd__grid">
        <figure className="q-fd__pic">
          <div
            className="q-fd__sel"
            role="img"
            aria-label="A line drawing of Daksh, dormscape’s founder"
          >
            <svg
              className="fd-art"
              viewBox="0 0 932 1084"
              fill="none"
              stroke="currentColor"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                pathLength="1"
                style={{ "--y": "0.013" } as CSSProperties}
                d="M436.0 32.8L440.0 27.8 446.0 23.4 461.0 16.4 476.0 14.0 488.0 17.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.025" } as CSSProperties}
                d="M452.0 42.8L460.0 35.6 467.0 31.0 474.0 28.4 483.0 26.8 490.0 26.8 501.0 30.0 507.0 33.8 511.0 38.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.030" } as CSSProperties}
                d="M389.0 54.8L390.2 51.8 396.0 44.8 403.0 39.2 409.0 36.0 421.0 32.8 431.0 32.8 432.0 33.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.031" } as CSSProperties}
                d="M451.0 42.8L436.0 33.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.031" } as CSSProperties}
                d="M435.0 33.8L432.0 33.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.031" } as CSSProperties}
                d="M432.0 33.8L423.8 49.8 423.0 53.8 425.0 58.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.033" } as CSSProperties}
                d="M513.0 38.8L522.0 35.8 528.0 35.8 538.0 39.0 545.0 43.8 549.6 48.8 553.6 56.8 555.0 63.8 555.0 73.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.036" } as CSSProperties}
                d="M511.0 38.8L505.0 43.8 500.6 51.8 500.2 55.8 503.0 59.2 507.0 59.2 512.4 53.8 513.8 47.8 513.0 39.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.040" } as CSSProperties}
                d="M451.0 43.8L451.0 47.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.045" } as CSSProperties}
                d="M450.0 48.8L448.2 51.8 448.2 54.8 450.0 57.6 452.0 58.4 454.2 56.8 454.6 53.8 453.0 48.8 452.0 48.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.046" } as CSSProperties}
                d="M400.0 77.8L401.6 67.8 405.4 59.8 413.0 52.4 419.0 49.8 420.0 50.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.050" } as CSSProperties}
                d="M562.0 67.8L565.0 61.8 571.0 57.0 581.0 53.8 593.0 53.8 604.0 57.0 613.0 62.8 619.2 70.8 622.0 78.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.050" } as CSSProperties}
                d="M360.0 64.8L358.0 62.0 352.0 58.0 342.0 54.8 336.0 54.0 328.0 55.4 322.0 57.8 309.0 66.8 305.8 70.8 299.2 81.8 297.0 90.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.051" } as CSSProperties}
                d="M393.0 57.8L389.0 55.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.053" } as CSSProperties}
                d="M367.0 68.8L375.0 61.4 381.0 58.2 385.0 57.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.054" } as CSSProperties}
                d="M387.0 76.8L384.0 69.8 384.0 65.8 386.0 58.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.061" } as CSSProperties}
                d="M326.0 104.8L332.2 84.8 340.0 73.8 350.0 67.2 359.0 66.8 360.0 65.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.061" } as CSSProperties}
                d="M361.0 65.8L365.0 68.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.064" } as CSSProperties}
                d="M366.0 74.8L366.0 69.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.069" } as CSSProperties}
                d="M504.0 108.8L509.2 93.8 517.0 85.2 537.0 76.4 544.0 74.8 552.0 74.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.069" } as CSSProperties}
                d="M586.0 109.8L584.4 99.8 581.8 93.8 577.0 86.8 568.0 79.0 556.0 74.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.070" } as CSSProperties}
                d="M365.0 75.8L364.0 78.8 366.0 81.4 368.0 78.8 367.0 75.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.070" } as CSSProperties}
                d="M553.0 75.8L552.0 81.8 545.0 91.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.073" } as CSSProperties}
                d="M401.0 78.8L408.0 78.8 418.0 81.4 422.0 83.4 429.0 89.8 431.8 93.8 435.0 104.8 434.6 112.8 432.6 116.8 429.0 119.6 423.0 120.8 416.0 118.8 409.0 113.8 404.2 106.8 401.6 99.8 399.0 80.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.074" } as CSSProperties}
                d="M654.0 142.8L658.2 130.8 659.0 120.8 656.4 107.8 652.8 97.8 649.0 91.8 642.0 85.4 634.0 81.2 624.0 79.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.074" } as CSSProperties}
                d="M398.0 79.8L391.0 81.2 381.0 85.0 366.0 94.8 355.6 105.8 347.4 121.8 345.0 132.8 345.0 138.8 348.8 152.8 353.0 158.8 358.0 162.4 364.0 162.4 370.0 159.4 376.0 152.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.074" } as CSSProperties}
                d="M621.0 79.8L609.0 82.4 598.0 88.8 594.6 92.8 590.6 100.8 590.0 109.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.075" } as CSSProperties}
                d="M623.0 80.8L623.0 90.8 619.4 105.8 615.4 113.8 607.0 123.8 601.0 127.4 594.0 127.2 590.4 121.8 590.0 111.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.085" } as CSSProperties}
                d="M298.0 91.8L306.0 92.6 312.0 94.8 325.0 104.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.087" } as CSSProperties}
                d="M270.0 122.8L270.6 116.8 272.2 112.8 279.0 102.8 289.0 95.8 294.0 94.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.088" } as CSSProperties}
                d="M297.0 116.8L296.0 115.8 294.0 102.8 295.0 95.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.090" } as CSSProperties}
                d="M662.0 97.8L665.6 101.8 671.4 112.8 673.0 120.8 673.0 128.8 671.0 136.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.092" } as CSSProperties}
                d="M464.0 137.8L457.4 132.8 454.0 123.8 457.0 111.8 464.0 104.2 475.0 99.8 486.0 99.8 493.0 102.0 503.0 109.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.098" } as CSSProperties}
                d="M328.0 129.8L328.0 117.8 326.0 105.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.102" } as CSSProperties}
                d="M504.0 110.8L504.8 122.8 509.4 132.8 517.0 139.4 520.0 138.6 522.0 135.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.103" } as CSSProperties}
                d="M584.0 117.8L585.0 116.8 585.0 111.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.108" } as CSSProperties}
                d="M298.0 116.8L303.0 118.8 303.0 119.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.109" } as CSSProperties}
                d="M526.0 135.8L524.0 128.8 524.0 123.8 525.2 120.8 531.0 117.8 540.0 119.0 547.0 124.8 553.8 132.8 556.4 138.8 559.0 151.8 559.0 159.8 557.2 170.8 550.6 187.8 545.0 193.4 541.0 195.4 537.0 194.8 532.0 191.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.110" } as CSSProperties}
                d="M283.0 143.8L284.0 142.8 286.4 130.8 289.2 124.8 292.0 121.0 296.0 118.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.111" } as CSSProperties}
                d="M328.0 129.8L320.0 135.6 316.0 136.8 312.0 136.2 303.4 130.8 297.0 119.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.114" } as CSSProperties}
                d="M236.0 161.8L236.6 147.8 239.2 140.8 244.0 133.8 249.0 129.4 254.0 126.8 263.0 124.0 269.0 123.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.115" } as CSSProperties}
                d="M405.0 177.8L404.0 170.8 407.4 154.8 415.6 137.8 422.0 130.8 433.0 124.2 441.0 124.2 449.6 129.8 454.0 137.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.117" } as CSSProperties}
                d="M270.0 126.8L271.4 133.8 275.0 142.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.120" } as CSSProperties}
                d="M328.0 129.8L331.0 135.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.126" } as CSSProperties}
                d="M672.0 137.8L683.0 136.4 690.0 138.6 696.0 142.8 704.4 151.8 711.4 164.8 715.0 181.8 713.4 190.8 710.0 193.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.127" } as CSSProperties}
                d="M671.0 137.8L667.0 143.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.131" } as CSSProperties}
                d="M652.0 144.8L644.0 141.8 637.0 142.0 634.0 143.8 632.0 146.8 632.0 150.8 636.0 154.4 643.0 154.6 648.4 151.6 652.0 144.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.133" } as CSSProperties}
                d="M283.0 143.8L276.0 143.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.133" } as CSSProperties}
                d="M274.0 143.8L269.0 146.2 264.6 150.8 260.6 160.8 260.0 175.8 261.8 185.8 268.2 205.8 276.6 221.8 281.0 227.8 296.0 241.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.133" } as CSSProperties}
                d="M654.0 143.8L657.0 144.8 665.0 143.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.135" } as CSSProperties}
                d="M285.0 145.8L289.0 146.6 292.0 148.8 299.8 157.8 302.0 163.8 301.8 168.8 300.0 171.6 296.0 172.8 293.0 172.0 290.6 169.8 285.6 159.8 284.0 146.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.135" } as CSSProperties}
                d="M237.0 162.8L252.0 149.4 256.0 147.2 260.0 146.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.136" } as CSSProperties}
                d="M432.0 204.8L433.8 201.8 436.6 184.8 440.8 173.8 448.0 162.8 454.0 156.8 461.0 152.0 474.0 147.8 481.0 148.4 487.0 150.6 492.6 154.8 495.8 159.8 498.0 169.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.145" } as CSSProperties}
                d="M710.0 193.8L709.0 192.8 707.4 180.8 702.6 169.8 694.0 161.2 688.0 158.2 682.0 156.8 670.0 158.2 661.0 162.6 654.0 167.8 646.2 177.8 640.0 193.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.150" } as CSSProperties}
                d="M218.0 207.8L214.4 204.8 210.6 196.8 210.4 182.8 214.4 173.8 222.0 165.8 228.0 162.2 235.0 162.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.151" } as CSSProperties}
                d="M237.0 163.8L237.0 172.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.159" } as CSSProperties}
                d="M237.0 172.8L233.4 176.8 231.0 188.8 231.8 198.8 237.0 210.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.159" } as CSSProperties}
                d="M237.0 172.8L244.6 186.8 249.0 191.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.166" } as CSSProperties}
                d="M405.0 182.8L405.0 179.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.170" } as CSSProperties}
                d="M406.0 183.8L415.0 192.2 427.8 199.0 431.0 204.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.171" } as CSSProperties}
                d="M404.0 184.8L404.0 191.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.171" } as CSSProperties}
                d="M516.0 185.8L516.6 191.8 520.0 203.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.173" } as CSSProperties}
                d="M494.0 188.8L493.0 187.8 490.0 187.8 486.0 189.0 482.8 191.8 480.4 196.8 480.0 201.8 481.2 205.8 487.0 212.4 493.0 215.4 501.0 217.2 508.0 216.4 515.0 211.8 519.0 204.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.175" } as CSSProperties}
                d="M691.0 210.8L687.0 212.8 680.0 212.8 671.0 210.6 658.0 202.8 654.4 198.8 653.0 194.8 654.2 191.0 657.0 189.6 665.0 190.2 671.0 193.6 681.0 202.8 691.0 209.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.175" } as CSSProperties}
                d="M564.0 212.8L581.0 189.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.178" } as CSSProperties}
                d="M417.0 207.8L407.8 194.8 405.0 192.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.179" } as CSSProperties}
                d="M360.0 207.8L364.0 208.2 375.0 213.4 384.0 213.2 394.8 206.8 403.0 193.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.179" } as CSSProperties}
                d="M710.0 193.8L710.0 196.8 709.0 197.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.183" } as CSSProperties}
                d="M710.0 198.8L714.0 204.8 714.8 211.8 714.0 218.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.184" } as CSSProperties}
                d="M692.0 209.8L697.0 209.4 701.0 207.4 708.0 199.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.184" } as CSSProperties}
                d="M361.0 199.8L359.0 206.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.188" } as CSSProperties}
                d="M219.0 207.8L224.0 203.6 229.0 203.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.189" } as CSSProperties}
                d="M563.0 212.8L549.0 215.8 543.0 215.8 532.0 212.6 521.0 204.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.190" } as CSSProperties}
                d="M329.0 222.8L320.0 222.8 310.0 219.6 301.2 212.8 300.0 205.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.190" } as CSSProperties}
                d="M432.0 212.8L432.0 205.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.192" } as CSSProperties}
                d="M358.0 207.8L353.0 210.8 346.0 217.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.193" } as CSSProperties}
                d="M411.0 253.8L419.8 240.8 423.0 228.8 423.4 220.8 422.2 213.8 420.8 210.8 418.0 208.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.194" } as CSSProperties}
                d="M407.0 250.8L412.8 240.8 415.4 233.8 417.8 218.8 417.0 209.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.195" } as CSSProperties}
                d="M237.0 211.8L234.0 216.0 230.0 216.8 227.0 216.0 219.0 210.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.195" } as CSSProperties}
                d="M251.0 265.8L242.0 263.6 235.0 259.2 228.0 252.8 220.6 242.8 216.6 234.8 214.0 223.8 215.2 214.8 217.0 211.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.195" } as CSSProperties}
                d="M238.0 211.8L245.0 216.6 253.0 219.4 264.0 217.8 265.0 216.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.197" } as CSSProperties}
                d="M496.0 224.8L491.0 232.8 485.0 237.0 475.0 239.8 465.0 239.8 454.0 236.6 448.0 232.8 440.4 224.8 436.2 216.8 433.0 213.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.197" } as CSSProperties}
                d="M601.0 262.8L600.0 263.8 592.0 264.8 581.0 263.4 573.0 258.8 566.6 251.8 562.0 239.8 562.0 224.8 564.0 213.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.198" } as CSSProperties}
                d="M348.0 259.8L350.0 263.8 358.0 270.2 364.0 273.6 375.0 277.0 386.0 277.8 402.0 273.0 408.0 269.2 415.0 262.8 424.8 247.8 430.0 231.8 431.0 214.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.201" } as CSSProperties}
                d="M330.0 222.8L345.0 217.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.202" } as CSSProperties}
                d="M345.0 226.8L346.0 218.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.203" } as CSSProperties}
                d="M287.0 259.8L277.0 261.6 267.0 260.2 259.0 256.4 253.0 251.8 244.6 242.8 238.6 231.8 238.2 222.8 240.0 220.6 243.0 219.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.203" } as CSSProperties}
                d="M714.0 219.8L709.4 229.8 702.0 238.4 696.0 240.8 690.0 239.8 687.0 240.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.203" } as CSSProperties}
                d="M715.0 219.8L722.0 221.0 728.0 225.8 731.8 231.8 734.4 240.8 733.4 250.8 730.8 257.8 728.6 261.8 724.0 264.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.206" } as CSSProperties}
                d="M297.0 242.8L310.0 246.8 318.0 246.8 324.0 245.0 330.0 239.8 332.6 235.8 332.6 228.8 330.0 223.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.207" } as CSSProperties}
                d="M603.0 260.8L608.0 258.4 614.0 252.8 620.4 241.8 621.4 235.8 620.8 228.8 619.0 225.8 616.0 224.0 612.0 225.0 608.0 227.8 603.2 234.8 600.6 240.8 600.0 255.8 602.0 260.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.207" } as CSSProperties}
                d="M356.0 224.8L346.0 227.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.211" } as CSSProperties}
                d="M345.0 228.8L343.0 244.8 346.0 256.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.219" } as CSSProperties}
                d="M250.0 275.8L241.0 275.8 234.0 274.2 228.0 271.4 221.0 265.8 215.2 257.8 211.6 249.8 211.0 242.8 213.0 237.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.219" } as CSSProperties}
                d="M714.0 238.8L715.0 237.8 718.0 239.0 721.4 243.8 723.0 250.8 723.0 263.8 724.0 264.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.223" } as CSSProperties}
                d="M696.0 270.8L693.6 255.8 687.0 241.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.225" } as CSSProperties}
                d="M289.0 255.8L293.4 251.8 296.0 243.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.229" } as CSSProperties}
                d="M290.0 247.8L288.0 254.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.230" } as CSSProperties}
                d="M637.0 270.8L642.0 268.6 648.6 261.8 651.0 254.8 650.4 250.0 647.0 249.0 641.6 252.8 636.6 261.8 636.0 269.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.231" } as CSSProperties}
                d="M411.0 253.8L407.0 250.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.231" } as CSSProperties}
                d="M407.0 250.8L401.0 257.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.234" } as CSSProperties}
                d="M403.0 259.8L407.0 258.6 411.0 253.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.237" } as CSSProperties}
                d="M351.0 256.8L361.0 263.0 373.0 265.8 381.0 265.8 392.0 262.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.238" } as CSSProperties}
                d="M345.0 257.8L339.4 266.8 332.0 274.2 328.0 276.4 318.0 278.8 313.0 278.8 312.0 277.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.240" } as CSSProperties}
                d="M311.0 275.8L312.6 267.8 316.0 259.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.240" } as CSSProperties}
                d="M310.0 276.8L305.0 275.8 299.0 272.2 294.0 267.8 288.0 259.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.241" } as CSSProperties}
                d="M399.0 262.8L401.0 262.8 402.0 260.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.242" } as CSSProperties}
                d="M628.0 276.8L613.0 274.0 606.0 268.8 602.0 262.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.244" } as CSSProperties}
                d="M717.0 274.8L724.0 264.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.248" } as CSSProperties}
                d="M251.0 275.8L267.0 268.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.250" } as CSSProperties}
                d="M635.0 273.8L636.0 270.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.251" } as CSSProperties}
                d="M716.0 274.8L708.0 274.8 697.0 271.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.251" } as CSSProperties}
                d="M688.0 301.8L692.4 291.8 695.0 278.8 695.0 272.8 696.0 271.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.254" } as CSSProperties}
                d="M628.0 276.8L631.0 275.0 634.0 274.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.254" } as CSSProperties}
                d="M672.0 297.8L660.0 297.8 652.0 296.2 646.0 293.4 637.2 283.8 636.0 275.8 635.0 274.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.254" } as CSSProperties}
                d="M717.0 275.8L716.0 280.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.255" } as CSSProperties}
                d="M628.0 276.8L629.0 277.8 631.0 290.8 630.0 298.8 630.6 308.8 643.4 331.8 648.0 352.8 646.0 371.8 646.0 387.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.255" } as CSSProperties}
                d="M272.0 392.8L271.0 391.8 268.0 376.8 263.2 347.8 258.0 336.8 260.2 326.8 255.2 323.6 254.2 321.8 255.4 310.8 248.4 305.8 247.0 301.8 247.0 292.8 250.6 281.8 251.0 276.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.257" } as CSSProperties}
                d="M311.0 278.8L310.0 279.8 310.0 292.8 311.0 293.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.260" } as CSSProperties}
                d="M716.0 281.8L719.2 285.8 720.0 291.8 719.0 295.8 715.0 301.8 710.0 305.8 704.0 308.2 694.0 308.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.260" } as CSSProperties}
                d="M715.0 281.8L712.0 282.0 706.0 284.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.271" } as CSSProperties}
                d="M292.0 340.8L292.4 337.8 297.2 327.8 308.8 307.8 311.0 300.8 311.0 293.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.279" } as CSSProperties}
                d="M678.0 307.8L682.0 307.0 687.0 302.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.280" } as CSSProperties}
                d="M695.0 303.8L693.0 306.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.286" } as CSSProperties}
                d="M692.0 309.8L690.0 323.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.297" } as CSSProperties}
                d="M691.0 324.8L699.0 321.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.299" } as CSSProperties}
                d="M351.0 327.8L356.0 323.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.301" } as CSSProperties}
                d="M369.0 329.8L366.0 326.4 363.0 325.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.301" } as CSSProperties}
                d="M690.0 325.8L678.4 351.8 676.0 367.8 667.0 408.8 667.0 412.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.302" } as CSSProperties}
                d="M427.0 326.8L433.0 338.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.304" } as CSSProperties}
                d="M352.0 329.8L357.0 330.0 361.0 332.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.305" } as CSSProperties}
                d="M301.0 330.8L293.0 356.8 294.4 368.8 281.0 385.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.305" } as CSSProperties}
                d="M437.0 330.8L438.0 337.8 436.8 343.8 435.0 344.4 433.0 342.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.305" } as CSSProperties}
                d="M348.0 330.8L343.8 332.8 343.0 336.8 344.0 337.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.306" } as CSSProperties}
                d="M368.0 331.8L361.0 332.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.307" } as CSSProperties}
                d="M525.0 335.8L528.0 332.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.307" } as CSSProperties}
                d="M361.0 332.8L357.0 335.2 345.0 336.8 344.0 337.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.311" } as CSSProperties}
                d="M514.0 339.8L516.0 336.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.313" } as CSSProperties}
                d="M343.0 338.8L339.0 340.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.314" } as CSSProperties}
                d="M424.0 339.8L430.0 342.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.314" } as CSSProperties}
                d="M384.0 340.8L394.0 342.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.314" } as CSSProperties}
                d="M339.0 340.8L342.0 344.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.314" } as CSSProperties}
                d="M348.0 343.8L371.0 340.8 382.0 340.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.319" } as CSSProperties}
                d="M327.0 347.8L334.0 345.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.319" } as CSSProperties}
                d="M604.0 345.8L599.0 348.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.319" } as CSSProperties}
                d="M336.0 345.8L337.0 346.8 341.0 346.8 342.0 345.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.320" } as CSSProperties}
                d="M319.0 363.8L332.6 350.8 335.0 346.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.320" } as CSSProperties}
                d="M607.0 346.8L611.0 351.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.322" } as CSSProperties}
                d="M452.0 383.8L447.8 371.8 442.0 362.8 436.0 357.4 420.0 348.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.326" } as CSSProperties}
                d="M607.0 354.8L600.0 353.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.326" } as CSSProperties}
                d="M612.0 353.8L613.0 353.8 616.0 357.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.329" } as CSSProperties}
                d="M635.0 393.8L625.4 378.8 617.0 371.6 608.0 366.0 593.0 360.6 569.0 356.8 544.0 357.8 526.0 363.0 516.0 368.4 509.0 373.8 504.4 379.8 501.0 386.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.331" } as CSSProperties}
                d="M615.0 358.8L614.0 359.8 615.0 360.8 616.0 359.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.331" } as CSSProperties}
                d="M617.0 358.8L622.0 362.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.332" } as CSSProperties}
                d="M508.0 359.8L507.0 359.8 502.6 365.8 497.0 376.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.335" } as CSSProperties}
                d="M397.0 362.8L410.0 366.0 419.0 371.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.336" } as CSSProperties}
                d="M317.0 363.8L302.0 364.0 300.0 366.8 301.0 370.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.336" } as CSSProperties}
                d="M378.0 363.8L370.0 365.4 361.0 369.0 343.0 381.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.337" } as CSSProperties}
                d="M318.0 364.8L315.0 371.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.341" } as CSSProperties}
                d="M527.0 380.8L546.0 371.2 558.0 369.8 569.0 371.6 582.0 376.0 588.0 379.2 594.0 384.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.343" } as CSSProperties}
                d="M301.0 371.8L292.0 381.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.343" } as CSSProperties}
                d="M314.0 371.8L302.0 371.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.344" } as CSSProperties}
                d="M448.0 415.8L440.8 430.8 431.0 444.8 420.0 455.2 410.0 461.6 401.0 465.2 385.0 468.8 375.0 468.8 359.0 465.2 348.0 461.0 337.0 453.8 331.6 447.8 320.2 428.8 315.8 415.8 313.0 397.8 313.0 385.8 315.0 372.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.348" } as CSSProperties}
                d="M406.0 376.8L412.0 378.6 422.0 384.2 424.8 387.6 422.0 388.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.350" } as CSSProperties}
                d="M353.0 387.8L357.0 383.4 365.0 378.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.350" } as CSSProperties}
                d="M500.0 387.8L489.0 382.2 478.0 379.8 467.0 379.8 453.0 383.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.352" } as CSSProperties}
                d="M303.0 547.8L298.0 502.8 297.0 484.8 292.0 455.8 290.0 435.8 294.0 391.8 293.8 384.8 292.0 381.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.352" } as CSSProperties}
                d="M284.0 388.8L292.0 381.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.354" } as CSSProperties}
                d="M548.0 385.8L549.0 384.8 547.0 384.0 542.0 384.4 525.0 392.6 523.0 394.8 523.4 396.2 530.0 396.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.355" } as CSSProperties}
                d="M452.0 384.8L451.0 409.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.358" } as CSSProperties}
                d="M280.0 387.8L279.0 387.8 276.0 391.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.358" } as CSSProperties}
                d="M580.0 387.8L587.0 392.4 594.0 398.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.359" } as CSSProperties}
                d="M501.0 388.8L500.0 389.8 500.8 420.8 507.2 440.8 514.6 453.8 524.0 465.8 539.0 476.6 547.0 480.2 566.0 483.8 579.0 483.8 594.0 480.2 604.0 475.2 616.0 463.8 623.8 451.8 631.6 432.8 636.0 412.8 636.0 399.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.359" } as CSSProperties}
                d="M346.0 391.8L352.0 388.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.359" } as CSSProperties}
                d="M360.0 392.8L353.0 388.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.360" } as CSSProperties}
                d="M280.0 393.8L283.0 389.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.362" } as CSSProperties}
                d="M647.0 396.8L643.0 393.4 636.0 392.8 635.0 393.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.363" } as CSSProperties}
                d="M635.0 393.8L635.0 398.8 636.0 399.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.363" } as CSSProperties}
                d="M271.0 395.8L263.0 393.8 259.0 394.2 251.0 399.0 246.8 404.8 242.6 414.8 238.0 437.8 237.2 449.8 239.8 465.8 260.6 529.8 265.2 540.8 269.6 547.8 276.0 554.4 284.0 557.8 291.0 556.6 302.0 548.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.364" } as CSSProperties}
                d="M276.0 398.8L279.0 394.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.366" } as CSSProperties}
                d="M492.0 396.8L494.0 429.8 497.0 446.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.366" } as CSSProperties}
                d="M274.0 398.8L273.0 398.8 272.0 396.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.367" } as CSSProperties}
                d="M646.0 397.8L643.0 399.2 637.0 398.8 636.0 399.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.368" } as CSSProperties}
                d="M652.0 398.8L656.6 401.8 664.0 414.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.369" } as CSSProperties}
                d="M288.0 414.8L275.0 399.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.369" } as CSSProperties}
                d="M651.0 399.8L652.2 404.8 659.0 415.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.369" } as CSSProperties}
                d="M593.0 399.8L589.0 402.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.369" } as CSSProperties}
                d="M595.0 399.8L600.0 402.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.370" } as CSSProperties}
                d="M380.0 416.8L387.0 416.0 399.0 412.4 408.0 408.6 420.0 400.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.375" } as CSSProperties}
                d="M646.0 438.8L645.0 437.8 644.0 430.8 645.0 407.8 646.0 406.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.378" } as CSSProperties}
                d="M568.0 425.8L556.0 423.2 546.0 419.6 534.0 413.4 530.0 409.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.379" } as CSSProperties}
                d="M448.0 413.8L450.0 410.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.379" } as CSSProperties}
                d="M451.0 410.8L452.0 411.8 451.0 414.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.380" } as CSSProperties}
                d="M288.0 459.8L283.8 446.8 277.8 434.8 270.4 421.8 265.0 414.8 261.0 412.4 258.0 412.2 253.0 415.0 249.0 420.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.382" } as CSSProperties}
                d="M629.0 564.8L637.0 570.0 644.0 570.8 651.0 568.4 660.4 558.8 667.4 543.8 687.2 489.8 692.0 464.8 692.0 452.8 688.2 429.8 684.6 421.8 679.0 416.2 675.0 414.4 668.0 413.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.383" } as CSSProperties}
                d="M664.0 414.8L662.0 416.8 660.0 416.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.384" } as CSSProperties}
                d="M448.0 435.8L451.0 415.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.385" } as CSSProperties}
                d="M659.0 417.8L652.6 424.8 648.4 435.8 646.0 438.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.394" } as CSSProperties}
                d="M252.0 470.8L251.0 461.8 252.0 452.8 255.8 434.8 259.0 426.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.397" } as CSSProperties}
                d="M680.0 430.8L679.0 429.8 674.0 430.2 667.2 434.8 654.2 454.8 647.0 471.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.405" } as CSSProperties}
                d="M644.0 466.8L646.8 444.8 646.0 438.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.407" } as CSSProperties}
                d="M674.0 440.8L679.0 464.8 679.0 474.8 677.0 485.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.418" } as CSSProperties}
                d="M281.0 452.8L269.0 460.8 264.2 467.8 261.0 477.8 261.0 486.8 262.8 492.8 267.0 497.2 277.0 502.8 284.0 511.6 287.0 512.8 289.4 511.6 290.8 507.8 289.6 501.8 281.8 489.8 281.0 486.8 281.6 480.8 288.0 466.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.428" } as CSSProperties}
                d="M433.0 496.8L423.0 490.8 419.4 485.8 419.0 480.8 420.6 473.8 426.0 463.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.431" } as CSSProperties}
                d="M654.0 466.8L660.8 473.8 666.4 488.8 668.0 499.8 664.4 510.8 661.0 514.0 651.2 517.2 645.8 525.2 644.0 525.6 641.6 523.8 641.6 515.8 649.2 502.8 651.0 496.8 650.4 490.8 646.0 477.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.432" } as CSSProperties}
                d="M508.0 500.8L517.0 496.4 521.4 488.8 521.4 479.8 515.0 467.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.433" } as CSSProperties}
                d="M498.0 469.8L498.2 475.8 494.0 482.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.446" } as CSSProperties}
                d="M641.0 483.8L640.0 484.8 637.0 499.8 628.0 555.8 628.0 563.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.452" } as CSSProperties}
                d="M433.0 490.8L434.0 489.8 442.0 490.4 450.0 494.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.456" } as CSSProperties}
                d="M504.0 493.8L503.0 494.8 493.0 495.4 487.0 498.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.461" } as CSSProperties}
                d="M485.0 501.8L478.0 505.2 467.0 505.8 461.0 504.0 456.0 499.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.491" } as CSSProperties}
                d="M375.0 531.8L370.2 539.8 368.0 546.8 371.0 555.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.492" } as CSSProperties}
                d="M529.0 547.8L495.0 534.2 488.0 532.8 482.0 533.4 469.0 537.8 451.0 532.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.492" } as CSSProperties}
                d="M557.0 532.8L562.4 542.8 564.0 552.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.492" } as CSSProperties}
                d="M407.0 544.8L430.0 536.4 444.0 532.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.506" } as CSSProperties}
                d="M391.0 548.8L398.0 552.2 407.0 553.8 443.0 553.8 465.0 558.8 471.0 558.8 492.0 554.8 529.0 555.8 537.0 554.2 545.0 550.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.506" } as CSSProperties}
                d="M323.0 618.8L310.6 590.8 307.0 574.8 304.0 549.8 303.0 548.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.521" } as CSSProperties}
                d="M615.0 613.8L616.6 602.8 622.4 584.8 626.0 565.8 627.0 564.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.527" } as CSSProperties}
                d="M417.0 570.8L431.0 579.6 439.0 583.2 468.0 588.8 493.0 585.2 500.0 582.6 514.0 574.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.566" } as CSSProperties}
                d="M489.0 617.8L472.0 613.8 461.0 613.8 447.0 616.4 443.0 618.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.567" } as CSSProperties}
                d="M614.0 614.8L610.4 617.8 605.4 626.8 597.0 637.8 582.0 652.8 564.0 668.2 524.0 694.6 506.0 702.2 492.0 704.8 459.0 704.8 447.0 703.8 429.0 700.2 415.0 695.0 395.0 682.2 361.0 655.8 335.0 630.8 326.0 619.8 325.0 619.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.567" } as CSSProperties}
                d="M615.0 614.8L616.0 615.8 615.0 624.8 615.0 672.8 616.0 677.8 616.0 690.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.575" } as CSSProperties}
                d="M327.0 704.8L326.0 694.8 326.0 668.8 321.0 622.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.638" } as CSSProperties}
                d="M617.0 691.8L622.0 692.6 628.0 696.8 651.0 721.8 684.0 752.8 695.0 765.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.639" } as CSSProperties}
                d="M611.0 835.8L614.4 827.8 617.0 812.8 625.0 748.8 625.0 740.8 622.0 730.8 616.0 692.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.651" } as CSSProperties}
                d="M262.0 765.8L318.0 708.8 322.0 706.2 326.0 705.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.652" } as CSSProperties}
                d="M327.0 706.8L327.0 727.8 324.0 752.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.696" } as CSSProperties}
                d="M324.0 774.8L326.0 759.8 325.8 756.8 324.0 753.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.696" } as CSSProperties}
                d="M323.0 753.8L320.2 757.8 318.0 771.8 316.0 793.8 316.0 815.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.705" } as CSSProperties}
                d="M438.0 763.8L446.0 774.8 457.0 782.6 472.0 786.8 487.0 785.8 488.0 784.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.707" } as CSSProperties}
                d="M696.0 765.8L701.0 766.2 779.0 797.0 850.0 830.6 901.0 850.0 918.0 859.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.707" } as CSSProperties}
                d="M14.0 865.8L33.0 857.4 79.0 842.4 99.0 834.6 251.0 768.0 260.0 765.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.708" } as CSSProperties}
                d="M168.0 1066.8L150.6 1000.8 150.2 991.8 152.0 989.2 169.0 979.2 207.0 953.0 209.0 949.8 207.0 946.0 169.0 910.8 167.2 906.8 215.4 836.8 238.4 800.8 258.6 771.8 261.0 766.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.708" } as CSSProperties}
                d="M740.0 1064.8L758.4 1015.8 758.4 1007.8 733.0 989.4 712.0 976.0 703.0 968.8 698.6 962.8 700.0 960.0 720.0 945.4 754.0 922.8 755.8 919.8 756.0 916.8 709.8 800.8 695.0 766.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.754" } as CSSProperties}
                d="M610.0 836.8L604.4 841.8 597.2 852.8 586.0 866.8 574.0 878.8 552.0 896.2 535.0 906.6 507.0 919.2 491.0 924.0 474.0 926.8 442.0 926.8 423.0 923.2 401.0 913.6 391.0 907.2 362.0 884.8 352.0 874.8 338.6 856.8 327.2 835.8 321.0 819.8 317.0 816.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.755" } as CSSProperties}
                d="M315.0 817.8L313.0 938.8 309.0 993.8 309.0 1025.8 308.0 1030.8 309.0 1055.8"
              />
              <path
                pathLength="1"
                style={{ "--y": "0.772" } as CSSProperties}
                d="M611.0 836.8L612.0 837.8 612.0 843.8 594.0 940.8 587.0 983.8 583.0 1016.8 574.0 1069.8"
              />
              <path
                className="fd-fill"
                d="M553.0 380.8 L552.0 382.8 L552.0 386.8 L554.0 386.8 L556.0 389.8 L553.0 391.8 L551.0 388.8 L549.0 387.8 L548.0 388.8 L546.0 388.8 L545.0 389.8 L545.0 396.8 L546.0 398.8 L551.0 403.8 L556.0 404.8 L557.0 405.8 L565.0 405.8 L569.0 403.8 L574.0 397.8 L574.0 395.8 L575.0 394.8 L575.0 389.8 L574.0 388.8 L575.0 387.8 L577.0 388.8 L577.0 384.8 L576.0 383.8 L574.0 383.8 L570.0 381.8 L566.0 381.8 L565.0 380.8Z"
              />
              <path
                className="fd-fill"
                d="M368.0 375.8 L368.0 379.8 L369.0 378.8 L371.0 379.8 L370.0 380.8 L371.0 387.8 L376.0 393.8 L380.0 395.8 L391.0 395.8 L396.0 393.8 L399.0 390.8 L401.0 385.8 L401.0 379.8 L400.0 377.8 L401.0 376.8 L403.0 376.8 L403.0 373.8 L398.0 372.8 L397.0 371.8 L380.0 371.8 L379.0 372.8 L375.0 372.8Z"
              />
              <path
                className="fd-fill"
                d="M601.0 340.8 L598.0 338.8 L600.0 337.8 L598.0 336.8 L599.0 337.8 L598.0 338.8 L596.0 337.8 L586.0 338.8 L585.0 337.8 L586.0 336.8 L588.0 336.8 L585.0 334.8 L580.0 336.8 L578.0 336.8 L577.0 335.8 L578.0 334.8 L574.0 336.8 L572.0 332.8 L568.0 331.8 L567.0 332.8 L562.0 332.8 L561.0 333.8 L560.0 331.8 L558.0 330.8 L557.0 331.8 L550.0 331.8 L544.0 334.8 L542.0 333.8 L543.0 332.8 L538.0 335.8 L536.0 334.8 L531.0 336.8 L525.0 341.8 L521.0 339.8 L519.0 340.8 L516.0 345.8 L516.0 349.8 L519.0 350.8 L523.0 348.8 L524.0 350.8 L527.0 352.8 L528.0 351.8 L530.0 351.8 L532.0 349.8 L533.0 349.8 L534.0 351.8 L537.0 351.8 L550.0 346.8 L551.0 347.8 L551.0 349.8 L553.0 350.8 L554.0 349.8 L561.0 348.8 L568.0 345.8 L570.0 345.8 L571.0 346.8 L570.0 347.8 L575.0 348.8 L576.0 347.8 L584.0 346.8 L585.0 345.8 L600.0 345.8Z"
              />
              <path
                className="fd-fill"
                d="M374.0 326.8 L374.0 330.8 L376.0 331.8 L375.0 332.8 L376.0 331.8 L378.0 331.8 L379.0 332.8 L377.0 333.8 L386.0 336.8 L384.0 335.8 L385.0 334.8 L387.0 334.8 L392.0 337.8 L394.0 337.8 L399.0 340.8 L397.0 341.8 L398.0 341.8 L401.0 345.8 L411.0 347.8 L415.0 349.8 L417.0 348.8 L418.0 346.8 L415.0 341.8 L416.0 340.8 L417.0 341.8 L420.0 341.8 L421.0 339.8 L421.0 337.8 L420.0 336.8 L422.0 335.8 L422.0 331.8 L415.0 325.8 L413.0 324.8 L414.0 325.8 L412.0 326.8 L403.0 322.8 L402.0 323.8 L398.0 323.8 L400.0 324.8 L399.0 325.8 L380.0 322.8 L379.0 323.8 L377.0 323.8 L379.0 323.8 L380.0 324.8 L379.0 325.8 L375.0 325.8Z"
              />
            </svg>
          </div>
          <figcaption className="q-fd__tag">
            <b>Daksh</b> · Founder
          </figcaption>
        </figure>
        <div className="q-fd__txt">
          <p className="q-fd__k" id="founder-t">
            A note from the founder
          </p>
          <blockquote className="q-fd__q">
            <p className="q-fd__lead">
              I built dormscape because <span className="q-nw">move-in</span>{" "}
              shouldn’t start with a guess.
            </p>
            <p>
              Every year, students show up with furniture that doesn’t fit and
              rugs that are too big, and they find out about the bed height too
              late. Room dimensions and layouts exist; they’re just buried,
              scattered or missing. So I started collecting them, hall by hall,
              and putting them in one place.
            </p>
            <p>
              dormscape is the tool I wish I’d had: know your room before you
              get there, plan it, and buy only what fits.
            </p>
          </blockquote>
          <p className="q-fd__sig">
            <span className="q-vc__av" aria-hidden="true">
              D
            </span>
            <span>
              <b>Daksh</b>
              <small>Founder, dormscape</small>
            </span>
          </p>
        </div>
      </div>
      <Fx name="founder" />
    </section>
  );
}
