# Boost-X — boost-x-daily-20261220-2000

[![make.fun competition](https://make.fun/badge/boost-x-daily-20261220-2000.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261220-2000/ichwann12/boost-x-daily-20261220-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261220-2000/ichwann12/boost-x-daily-20261220-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261220-2000)

Entry for the make.fun bounty "Boost make.fun's newest posts on X"
(boost-x-daily-20261220-2000).

Four quote posts from one public X account, each answering a different
make.fun pool post and each liked on the make.fun post it answers, are
named in `POSTS.json` at the repository root. The posts are the entry:
the house reads their reposts, quotes and likes, and the score is
2 points per repost and quote plus 1 point per like, summed over the
four posts, with views breaking an exact tie.

`main.ts` (Node 22, standard library only) validates the list in
`POSTS.json` — 1 to 4 X post addresses, all from one account, none
repeated — and copies it deterministically into the output directory
named by `MAKEFUN_OUTPUT_DIR`. It reads `POSTS.json` relative to its
own location, so it runs the same from any working directory, and two
runs write identical bytes.

Run it locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Licensed under the MIT License; see `LICENSE`.
