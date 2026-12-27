package discovery

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"unicode/utf8"
)

var destinations, loadErr = buildIndex(catalog)

func (idx *index) parse(raw string) (query, error) {
	if len(raw) > 2048 {
		return query{}, errors.New("Query too long")
	}
	values, err := url.ParseQuery(raw)
	if err != nil {
		return query{}, errors.New("Invalid query encoding")
	}
	var q query
	for key, list := range values {
		if len(list) != 1 || !utf8.ValidString(list[0]) {
			return q, errors.New("Invalid or repeated filter")
		}
		value := strings.TrimSpace(list[0])
		switch key {
		case "q":
			if utf8.RuneCountInString(value) > 120 {
				return q, errors.New("Search is limited to 120 characters")
			}
			q.text = value
		case "interest":
			q.interest = value
		case "sort":
			if value != "price" && value != "relevance" {
				return q, errors.New("Invalid sort order")
			}
			q.sort = value
		case "similar":
			if _, ok := idx.byID[value]; !ok {
				return q, errors.New("Unknown destination")
			}
			q.similar = value
		case "month", "budget":
			n, e := strconv.Atoi(value)
			if e != nil || n < 1 || (key == "month" && n > 12) || (key == "budget" && n > 1000000) {
				return q, fmt.Errorf("Invalid %s", key)
			}
			if key == "month" {
				q.month = n
			} else {
				q.budget = n
			}
		default:
			return q, errors.New("Unknown filter")
		}
	}
	return q, nil
}

func Handler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "no-store")
	enc := json.NewEncoder(w)
	fail := func(status int, message string) {
		w.WriteHeader(status)
		_ = enc.Encode(map[string]string{"error": message})
	}
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		fail(http.StatusMethodNotAllowed, "Use GET")
		return
	}
	if loadErr != nil {
		fail(http.StatusServiceUnavailable, "Catalogue unavailable")
		return
	}
	q, err := destinations.parse(r.URL.RawQuery)
	if err != nil {
		fail(http.StatusBadRequest, err.Error())
		return
	}
	results := destinations.search(q)
	_ = enc.Encode(struct {
		Items []match `json:"items"`
		Total int     `json:"total"`
	}{results, len(results)})
}
