package discovery

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestTravelWindows(t *testing.T) {
	for input, want := range map[string]string{
		"Nov–Feb":          "110000000011",
		"Mar-May, Sep–Oct": "001110001100",
		"Jun":              "000001000000",
		"Jan–Dec":          "111111111111",
	} {
		got, err := months(input)
		if err != nil {
			t.Fatal(err)
		}
		for i, bit := range want {
			if got[i+1] != (bit == '1') {
				t.Errorf("%s: wrong result for month %d", input, i+1)
			}
		}
	}
	if _, err := months("Bad–Feb"); err == nil {
		t.Error("accepted unknown month")
	}
}

func TestIndex(t *testing.T) {
	if loadErr != nil {
		t.Fatal(loadErr)
	}
	for _, raw := range []string{"[]", "[{}", "[{}]", "null"} {
		if _, err := buildIndex([]byte(raw)); err == nil {
			t.Errorf("accepted %q", raw)
		}
	}
	p := destinations.places[0].place
	repeated, _ := json.Marshal([]place{p, p})
	if _, err := buildIndex(repeated); err == nil {
		t.Error("accepted duplicate ID")
	}
	for _, d := range destinations.places {
		hits := destinations.search(query{text: d.Title})
		if len(hits) == 0 || destinations.places[destinations.byID[hits[0].ID]].title != d.title {
			t.Errorf("expected exact title first for %q", d.Title)
		}
	}
}

func request(method, raw string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, "/api/discover", nil)
	r.URL.RawQuery = raw
	w := httptest.NewRecorder()
	Handler(w, r)
	return w
}

func results(t *testing.T, raw string) []match {
	t.Helper()
	w := request(http.MethodGet, raw)
	var body struct {
		Items []match
		Total int
	}
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &body) != nil ||
		body.Items == nil || body.Total != len(body.Items) {
		t.Fatalf("%q: HTTP %d, invalid response %s", raw, w.Code, w.Body)
	}
	return body.Items
}

func TestSearch(t *testing.T) {
	if loadErr != nil {
		t.Fatal(loadErr)
	}
	if got := len(results(t, "")); got != len(destinations.places) {
		t.Errorf("expected full catalogue, got %d", got)
	}
	for _, q := range []string{"q=dzukou+valley", "q=Dz%C3%BCko", "q=nagaland+nature&month=6&budget=1800"} {
		t.Run(q, func(t *testing.T) {
			t.Parallel()
			if got := results(t, q); len(got) == 0 || got[0].ID != "dzukou" {
				t.Errorf("Dzüko Valley missing from %v", got)
			}
		})
	}
	for _, q := range []string{"q=orchha&month=5", "q=orchha&budget=1599", "q=orchha+xyz", "q=orchha&interest=Nature"} {
		if got := results(t, q); len(got) != 0 {
			t.Errorf("expected empty result for %s", q)
		}
	}
	hits := results(t, "interest=Heritage&month=1&budget=2000&sort=price")
	if len(hits) < 2 {
		t.Fatal("expected several heritage sites")
	}
	for i, h := range hits {
		d := destinations.places[destinations.byID[h.ID]]
		if !d.season[1] || d.Label != "Heritage" || h.PricePerDay > 2000 || h.PricePerDay != d.PricePerDay ||
			(i > 0 && hits[i-1].PricePerDay > h.PricePerDay) {
			t.Errorf("unexpected item %v at %d", h, i)
		}
	}
}

func TestRelated(t *testing.T) {
	hits := results(t, "similar=orchha")
	if len(hits) != 4 || hits[0].Reason != "Also in Madhya Pradesh" {
		t.Fatalf("missing local suggestions: %v", hits)
	}
	seen := map[string]bool{"orchha": true}
	for _, m := range hits {
		if seen[m.ID] || m.Reason == "" {
			t.Errorf("invalid suggestion %v", m)
		}
		seen[m.ID] = true
	}
}

func TestHTTPValidation(t *testing.T) {
	for _, raw := range []string{"month=0", "month=13", "month=1&month=2", "budget=-1", "budget=3.14",
		"sort=random", "similar=unknown", "unknown=x", "q=%FF", "q=%XX", "q=" + strings.Repeat("x", 121), strings.Repeat("q", 2049)} {
		w := request(http.MethodGet, raw)
		if w.Code != http.StatusBadRequest || !json.Valid(w.Body.Bytes()) {
			t.Errorf("expected JSON bad request, got %d for %.40s", w.Code, raw)
		}
	}
	if w := request(http.MethodPost, ""); w.Code != http.StatusMethodNotAllowed || w.Header().Get("Allow") != "GET" {
		t.Error("expected a GET-only endpoint")
	}
}
