VHS Detailed Progress - explicit panel build
The detailed progress panel is real HTML in index.html, not injected by the main dashboard renderer.
vhs-detailed-progress.js independently refreshes the counters from the existing dsa-learning-progress-v1
and vhs-learning-topic-leetcode-completed-v1 localStorage keys.
Panel location: directly below DSA Learning Path heading and above Learning topics.
Run from this folder: python3 -m http.server 5501
Open: http://localhost:5501
