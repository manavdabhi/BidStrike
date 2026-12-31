/** The BidStrike mark. Pass a new `strike` number to bring the gavel down. */
export default function Logo({ strike = 0 }) {
  return (
    <span className="flex items-center gap-3">
      <svg viewBox="4 6 112 75" fill="currentColor" aria-hidden="true" className="h-11 w-auto overflow-visible lg:h-14">
        <path d="M47 9H95C106 9 111.5 17 111.5 26c0 7-4 12-9.5 14.6 7.5 2.9 11.2 9.4 11.2 16.4C113.2 69 103 78 90 78H55l12-14h22c5.5 0 8.3-3.5 8.3-7.5 0-5-4.3-8-10.8-8C91.5 46.2 97 41.5 97 37.5c0-2-1-3.3-2.5-4.5L83 22.3c-2-2-4-3.3-7-2.1l-15 4.6z" />
        <path d="M7 54.3L15 49l1.5-1.3L40 37.5l25.5-9L58 40.3l-9 .7-25 10z" />
        <path
          key={strike}
          className={`gavel ${strike > 0 ? 'gavel-strike' : ''}`}
          d="M79 23.6L92.3 36.4 86.5 43l-5.6-4.8c-1.4 2.3-2.4 2.3-4.4 3.3L44.5 78h-24l26.3-28.5h8.4L47 60.5l27.3-28-1.8-1.7c-1.7-1.6-1.2-3.6.6-4.3z"
        />
      </svg>
      <span className="display text-2xl font-extrabold lg:text-[2rem]">
        Bid<span className="text-accent">Strike</span>
      </span>
    </span>
  )
}
