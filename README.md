# The World in One Day: Friday 27 November 2026

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/tommy-project/ni-27-world-in-one-day/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/tommy-project/ni-27-world-in-one-day/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

One 1024x1024 image that sums up the world's news on Friday 27 November 2026.
It carries 38 stories from 7 regions, led by three large front-page leads: the EU summit ending without a budget deal, New Zealand's final count leaving the coalition one seat short, and Zelensky telling the BBC that Trump's "friend" Putin is like Hitler. Ten pictured cards sit below the leads, and the remaining 25 stories appear as short briefs. Every figure on the page was checked against a source before it went in, and no story was invented. The dataset was swept to a 12:30 UTC 27 November 2026 cutoff, and stories from other days appear only in the image's DATE CHECK, left out on purpose.

## Run it

The entrypoint is `main.ts` (Node 22, standard library only). It copies `entry.png` into the output directory and nothing else.

```sh
node main.ts
```

The output directory comes from `MAKEFUN_OUTPUT_DIR` and defaults to `/output`. The copy is byte-identical on every run.

## Files

- `board.html` - the single-file broadsheet that renders the image
- `entry.png` - the 1024x1024 entry image
- `main.ts` - the entry program (Node 22)
- `thumb-300.png`, `thumb-256.png` - thumbnails

## License

MIT
