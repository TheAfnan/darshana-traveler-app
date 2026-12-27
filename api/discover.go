package handler

import (
	"net/http"

	"github.com/TheAfnan/darshana-traveler-app/discovery"
)

// Handler is the Vercel Go function for GET /api/discover.
func Handler(w http.ResponseWriter, r *http.Request) {
	discovery.Handler(w, r)
}
