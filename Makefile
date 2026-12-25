#PAGEFIND_VERSION = 1.5.2
PAGEFIND_BIN ?= pagefind

.DEFAULT_GOAL := build
.PHONY: build preview serve serve-drafts clean

build:
	hugo --gc
	@if command -v $(PAGEFIND_BIN) >/dev/null 2>&1; then \
	  $(PAGEFIND_BIN) --site public; \
	else \
	  echo "WARNING: pagefind not found (PAGEFIND_BIN=$(PAGEFIND_BIN)); skipping search index - site still builds"; \
	fi

preview: build
	@if command -v $(PAGEFIND_BIN) >/dev/null 2>&1; then \
	  $(PAGEFIND_BIN) --site public --serve; \
	else \
	  echo "pagefind not found; falling back to hugo server (no search index)"; \
	  hugo server --disableFastRender; \
	fi

serve:
	hugo server --disableFastRender

# Posts are written as drafts until the commentary goes in; `serve` hides them.
serve-drafts:
	hugo server --buildDrafts --disableFastRender

clean:
	rm -rf public/
	rm -rf resources/