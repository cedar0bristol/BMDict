var e = {
    "loadIt" : async function() {
		const ids = ["searchButton","results","word", "resultDesc1", "resultDesc2",
			"prev", "next", "pageSizeInput", "setPageSizeButton",
			"selectedRadical", "mradresult", "radbox", "resetSpan"
		];
		for(var i = 0; i < ids.length; i++) {
			e[ids[i]] = document.getElementById(ids[i]);
		}
        const boxes = document.querySelectorAll("#radbox > *"); // select all direct descendent divs 
		e.radBoxes = [];
        boxes.forEach((b) => {
            b.addEventListener("click", e.clickedRad);
			if (b.innerHTML.indexOf("<div>") > -1) {
				e.radBoxes.push(b);
			}
        }); 
        const images = document.querySelectorAll("#radbox img");
        images.forEach((i) => {
            i.addEventListener("click", e.clickedRadImg)
        });
		e.resetSpan.addEventListener("click", e.resetRads);
		const response = await fetch("kradfileUTF8");
        e.radFile = await response.text();
		e.searchButton.addEventListener("click", e.clickSearch);
		e.prev.addEventListener("click", e.clickPrev);
		e.next.addEventListener("click", e.clickNext);
		e.mradresult.addEventListener("click", e.clickedOnMrad);
		e.setPageSizeButton.addEventListener("click", e.setPageSize);
		// so we don't do a dom query later
		const response2 = await fetch("edict3");
		if (!response2.ok) {
			alert(`edict did not load status ${response2.status}`);
		}
		e.dictionary = await response2.text();
		e.dictionaryLength = e.dictionary.length;
		// console.log(`dictionary length is ${e.dictionary.length}`);
    },
	"selectedColor" : "white",
	"selectedFontColor" : "black",
	"getMatch" : function(line, searchString) {
		const ind1 = line.indexOf(searchString);
		// console.log(`ind1 is ${ind1}`);
		const line1 = line.substring(0, ind1);
		const line2 = line.substring(ind1 + searchString.length);
		return `${line1}<span class="y">${searchString}</span>${line2}`;
	},
	"setPageSize" : function() {
		e.pageSize = parseInt(e.pageSizeInput.value);
		if (isNaN(e.pageSize)) {
			e.pageSize = 10;
			e.pageSizeInput.value = 10;
		}
	},
	"pageSize" : 10,
	"allMatches" : [], // list of the index of all matches found for the current search string
    "clickSearch" : function() {
		e.currentPage = 0;
		e.resultDesc1.innerHTML = "";
		e.allMatches = [];
		let index = 0; 
		const len = e.dictionaryLength;
		const searchString = e.word.value;
		e.currentSearchString = e.word.value; // gotta mark the place
		if (searchString.trim().length <= 0) {
			alert("please enter something to search for to the left of the search button");
			return;
		}
		const matches = [];
		let matchCount = 0;
		const MATCH_LIMIT = 500;
		while (index < len && matchCount < MATCH_LIMIT) {
			index = e.dictionary.indexOf(searchString, index);
			if (index < 0) { break; }
			// if it really is a match, push it
			e.allMatches.push(index);
			index++;
			matchCount++;
		}
		e.displayMatches(0, e.pageSize, searchString);
	},
	"currentPage" : 0,
	"currentSearchString" : "",
	"displayMatches" : function(allMatchesIndex, howMany, searchString) { // allMatchesIndex == position in the allMatches array
		let index = allMatchesIndex * howMany;
		const end = index + howMany;
		let len = e.dictionary.length; 
		const matches = [];
		while (index < end && index < e.allMatches.length) {
			let currentLineBegin = e.allMatches[index];
			let currentLineEnd = e.allMatches[index];
			for(let i1 = e.allMatches[index]; i1 > 0; i1--) {
				if (e.dictionary[i1] == "\n") {
					currentLineBegin = i1;
					break;
				}
			}
			// 5000 is an arbitrary number. No entry is that long and the loop should never go that long, but if something goes wrong, it's a good number for making it visibly obvious that something has gone wrong
			for (let i2 = e.allMatches[index]; i2 < len; i2++) {
				if (e.dictionary[i2] == "\n") {
					currentLineEnd = i2;
					break;
				}
			}
			let theMatch = e.dictionary.substring(currentLineBegin, currentLineEnd).trim();
			// console.log(`1. the match is "${theMatch}"`);
			theMatch = e.getMatch(theMatch, searchString);
			theMatch = `${index + 1} - ${theMatch}`;
			// console.log(`1. the match is "${theMatch}"`);
			matches.push(theMatch);
			index++;
			// console.log(`index is ${index} end is ${end}`);
		}
		const matchesInner = matches.join("</p><p>");
		e.results.innerHTML = `<p>${matchesInner}</p>`;
		let from = (allMatchesIndex * howMany) + 1;
		let thru = from + howMany -1;
		if (thru > e.allMatches.length) {
			thru = e.allMatches.length;
		}
		e.resultDesc1.innerHTML = `showing ${from}-${thru} of ${e.allMatches.length} matches`;
	},
	"clickPrev" : function() {
		if (e.currentPage > 0) {
			e.currentPage--;
			e.displayMatches(e.currentPage, e.pageSize, e.currentSearchString)
		}
	},
	"clickNext" : function() {
		if (((e.currentPage + 1) * e.pageSize) < e.allMatches.length) {
			e.currentPage++;
			e.displayMatches(e.currentPage, e.pageSize, e.currentSearchString);
		}
	},
    "clickedRad" : function (event) {
        var tgt = event.target;
        e.selectRad(tgt);
    },
    "selectRad" : function(radDiv) {
        const copy = radDiv.cloneNode(true);
         var kanjiRad = e.getKanji(radDiv);
        if (kanjiRad) {
            if (e.deselect(kanjiRad)) {
                radDiv.style.backgroundColor = "";
				radDiv.style.color = "white";
                var img = radDiv.querySelector("img");
                if (img) {
                    img.style.filter = "invert(100%)";
                }
            }
            else {
                radDiv.style.backgroundColor = e.selectedColor;
				radDiv.style.color = e.selectedFontColor; 
                e.selectedRadical.appendChild(copy); 
                var img = radDiv.querySelector("img");
                if (img) {
                    img.style.filter = "invert(0%)";
                }
            }
            e.radLookUp();
        }        
    },
    "clickedRadImg" : function (event) {
        // get the containing div and give it the treatment it gets when clicked on
        e.selectRad(event.target.parentElement);
    },
    "getKanji" : function(el){
        var kanjiDiv = el.querySelector("div");
        if (kanjiDiv) {
            return kanjiDiv.innerText;
        }
        return "";
    },
    "deselect" : function(kanjiRad) { 
        const inTheBox = document.querySelectorAll("#selectedRadical > div");
        let found = false;
        inTheBox.forEach((s) => {
            const k = e.getKanji(s); 
            if (k == kanjiRad) {
                s.remove();
                found = true;
            }
        });
        return found;
    },
	"resetRads" : function() {
		e.radsAvailable = {};
		e.outlineAvailableRads();
		e.radBoxes.forEach((b) => { 
			b.style.backgroundColor = ""; 
			b.style.color = "white";
			let img = b.querySelector("img"); 
			if (img) {img.style.filter="invert(100%)";}
		});
		e.selectedRadical.innerHTML = "";
	},
	"radsAvailable" : {}, // empty dict of rads that can be selected
    "radLookUp" : function() {
        const inTheBox = document.querySelectorAll("#selectedRadical > div");
        const rads = [];
		e.radsAvailable = {};
        e.mradresult.innerHTML = "";
        inTheBox.forEach((s) => {
            const kRad = e.getKanji(s);
            if (kRad) { rads.push(kRad); }
        });
        if (rads.length) {
            const [first, ...others] = rads; 
            var ind1 = e.radFile.indexOf(first);
            var results = []; // this one to keep the results unique
            var resultKanji = []; // this one so we can sort them by simpler ones first 
            while (ind1 > 0) {
                var line = e.getLine(ind1);
                var othersMatch = true;
                others.forEach((o) => {
                    if (line.indexOf(o) < 0) { othersMatch = false; }
                });
                if (othersMatch && line.indexOf(':') > 0) {
					const lineParts = line.split(':') 
                    const kanji = lineParts[0].trim();
                    if (!resultKanji.includes(kanji)) { 
                        resultKanji.push(kanji); 
                        results.push({ "kanji" : kanji, "radCount" : line.length });
                    }
					if (lineParts.length > 1) {
						const radString = lineParts[1];
						const radStringArray = radString.split(" ");
						radStringArray.forEach((r) => {
							if (r && !e.radsAvailable[r]) { 
								e.radsAvailable[r] = 1;
							} 
						});
					}
                }
                ind1 = e.radFile.indexOf(first, ind1 + 1);
            }
            if (results.length) { // sort the results by the number of constituent radicals (the length of the line it was found on)
                results.sort((x,y) => x.radCount - y.radCount)
                    .forEach((r) => { 
						e.addKanji(r.kanji);
                });
				// outline the radicals that you can select and still have results
				e.outlineAvailableRads();
            }
        }
    },
	"addKanji" : function(k) {
		const s = document.createElement("span");
		s.innerText = k;
		e.mradresult.appendChild(s);
	},
    "getLine" : function(index) {
        let iStart = index;
        let iEnd = index; 
        for (let i = index; i--; i > 0) { 
            if (e.radFile[i] == '\n') 
            {
                iStart = i;
                break;
            }
        } 
        for (let i = index; i++; i < e.radFile.length) {
            if (e.radFile[i] == '\n') 
            { 
                iEnd = i;
                break;
            }
        }
        return e.radFile.substring(iStart, iEnd).trim();
    },
	"clickedOnMrad" : function() {
		var targetSpan = event.target;
		// console.log("clicked on " + targetSpan.innerText);
		if (targetSpan.tagName == "SPAN") {
			e.word.value += targetSpan.innerText;  
		}
	},
	"outlineAvailableRads" : function() { 
		e.radBoxes.forEach((r) => {
			let outline = false;
			r.childNodes.forEach((n) => {
				outline = n.innerText && e.radsAvailable[n.innerText];
			});
			if (outline) {
				r.style.outline = "2px solid red";
				r.style.outlineOffset = "-2px";
			}
			else {
				r.style.outline = "";
			}
		});
	}
}
window.onload = e.loadIt;

