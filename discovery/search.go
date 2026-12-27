// Package discovery owns Darshana's read-only destination index.
// Both the local HTTP server and Vercel function use the same embedded catalogue.
package discovery

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"sort"
	"strings"
	"time"
	"unicode"
)

//go:embed catalog.json
var catalog []byte

type place struct {
	ID          string
	Title       string
	Label       string
	State       string
	PricePerDay int
	Tags        []string
	Description string
	BestTime    string
	Featured    bool
}

type document struct {
	place
	title, state, interest, activities, text string
	season                                   [13]bool // indexed by time.Month (1 through 12)
}

type index struct {
	places []document
	byID   map[string]int
}

func normalize(s string) string {
	s = strings.Map(func(r rune) rune {
		switch {
		case r == 'ü' || r == 'Ü':
			return 'u'
		case unicode.Is(unicode.Mn, r):
			return -1
		case unicode.IsLetter(r) || unicode.IsNumber(r):
			return unicode.ToLower(r)
		default:
			return ' '
		}
	}, s)
	return strings.ReplaceAll(strings.Join(strings.Fields(s), " "), "dzukou", "dzuko")
}

// Multiple windows and windows crossing New Year are inclusive.
func months(s string) (out [13]bool, err error) {
	for _, window := range strings.Split(strings.ReplaceAll(s, "–", "-"), ",") {
		start, end, ok := strings.Cut(strings.TrimSpace(window), "-")
		if !ok {
			end = start
		}
		a, e1 := time.Parse("Jan", strings.TrimSpace(start))
		b, e2 := time.Parse("Jan", strings.TrimSpace(end))
		if e1 != nil || e2 != nil {
			return out, fmt.Errorf("invalid season %q", s)
		}
		for m := a.Month(); ; m = m%12 + 1 {
			out[m] = true
			if m == b.Month() {
				break
			}
		}
	}
	return out, nil
}

func buildIndex(raw []byte) (*index, error) {
	var records []place
	if err := json.Unmarshal(raw, &records); err != nil {
		return nil, err
	}
	if len(records) == 0 {
		return nil, fmt.Errorf("empty catalogue")
	}
	idx := &index{byID: map[string]int{}}
	for _, p := range records {
		_, duplicate := idx.byID[p.ID]
		if duplicate || p.ID == "" || p.Title == "" || p.PricePerDay <= 0 || p.State == "" || p.Label == "" || len(p.Tags) < 3 {
			return nil, fmt.Errorf("invalid or repeated destination %q", p.ID)
		}
		season, err := months(p.BestTime)
		if err != nil {
			return nil, fmt.Errorf("%s: %w", p.ID, err)
		}
		d := document{place: p, title: normalize(p.Title), state: normalize(p.State),
			interest: normalize(p.Label), activities: normalize(strings.Join(p.Tags, " ")),
			text: normalize(p.Description + " " + p.ID), season: season}
		idx.byID[p.ID] = len(idx.places)
		idx.places = append(idx.places, d)
	}
	return idx, nil
}

// Give direct place matches precedence over incidental mentions in descriptions.
// Each query word must occur, even if words occur in separate fields.
func (d document) relevance(phrase string, words []string) (int, bool) {
	score := 0
	for _, word := range words {
		switch {
		case strings.Contains(d.title, word):
			score += 10
		case strings.Contains(d.state, word):
			score += 7
		case strings.Contains(d.interest, word):
			score += 5
		case strings.Contains(d.activities, word):
			score += 3
		case strings.Contains(d.text, word):
			score++
		default:
			return 0, false
		}
	}
	if d.title == phrase {
		score += 20
	}
	return score, true
}

type query struct {
	text, interest, sort, similar string
	budget, month                 int
}

type match struct {
	ID          string `json:"id"`
	PricePerDay int    `json:"pricePerDay"`
	Reason      string `json:"reason,omitempty"`
	score       int
	featured    bool
}

func (d document) affinity(source document) (score int, reason string) {
	if source.state == d.state {
		score += 4
		reason = "Also in " + d.State
	}
	if source.interest == d.interest {
		score += 5
		if reason == "" {
			reason = d.Label
		}
	}
	if score == 0 {
		return 0, ""
	}
	// Break ties in favour of compatible travel windows and comparable daily costs.
	for m := 1; m <= 12; m++ {
		if source.season[m] && d.season[m] {
			score++
			break
		}
	}
	if d.PricePerDay <= source.PricePerDay {
		score++
	}
	return score, reason
}

func (idx *index) search(q query) []match {
	phrase := normalize(q.text)
	words := strings.Fields(phrase)
	matches := make([]match, 0, len(idx.places))
	for _, d := range idx.places {
		if d.ID == q.similar || (q.interest != "" && d.Label != q.interest) ||
			(q.month != 0 && !d.season[q.month]) || (q.budget != 0 && d.PricePerDay > q.budget) {
			continue
		}
		score, ok := d.relevance(phrase, words)
		if !ok {
			continue
		}
		m := match{ID: d.ID, PricePerDay: d.PricePerDay, score: score, featured: d.Featured}
		if q.similar != "" {
			weight, reason := d.affinity(idx.places[idx.byID[q.similar]])
			if weight == 0 {
				continue
			}
			m.Reason = reason
			m.score += weight
		}
		matches = append(matches, m)
	}
	sort.SliceStable(matches, func(i, j int) bool {
		a, b := matches[i], matches[j]
		if q.sort == "price" && a.PricePerDay != b.PricePerDay {
			return a.PricePerDay < b.PricePerDay
		}
		if a.score != b.score {
			return a.score > b.score
		}
		return a.featured && !b.featured
	})
	if q.similar != "" && len(matches) > 4 {
		matches = matches[:4]
	}
	return matches
}
