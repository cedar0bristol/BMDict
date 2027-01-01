var rt = {
    "selectedColor" : "lightBlue",
    "loadIt" : async function () {
        const ids = ["selected", "mradresult"];
        ids.forEach((i) => {
            rt[i] = document.getElementById(i);
        });
        const boxes = document.querySelectorAll("#radbox > *"); // select all direct descendent divs 
        boxes.forEach((b) => {
            b.addEventListener("click", rt.clickedRad);
        }); 
        const images = document.querySelectorAll("#radbox img");
        images.forEach((i) => {
            i.addEventListener("click", rt.clickedRadImg)
        });
		const response = await fetch("kradfileUTF8");
        rt.radFile = await response.text();
    },
    "clickedRad" : function (event) {
        var tgt = event.target;
        rt.selectRad(tgt);
    },
    "selectRad" : function(radDiv) {
        const copy = radDiv.cloneNode(true);
         var kanjiRad = rt.getKanji(radDiv);
        if (kanjiRad) {
            if (rt.deselect(kanjiRad)) {
                radDiv.style.backgroundColor = "";
                var img = radDiv.querySelector("img");
                if (img) {
                    img.style.filter = "";
                }
            }
            else {
                radDiv.style.backgroundColor = rt.selectedColor;
                rt.selected.appendChild(copy); 
                var img = radDiv.querySelector("img");
                if (img) {
                    img.style.filter = "invert(100%)";
                }
            }
            rt.radLookUp();
        }        
    },
    "clickedRadImg" : function (event) {
        // get the containing div and give it the treatment it gets when clicked on
        rt.selectRad(event.target.parentElement);
    },
    "getKanji" : function(el){
        var kanjiDiv = el.querySelector("div");
        if (kanjiDiv) {
            return kanjiDiv.innerText;
        }
        return "";
    },
    "deselect" : function(kanjiRad) { 
        const inTheBox = document.querySelectorAll("#selected > div");
        let found = false;
        inTheBox.forEach((s) => {
            const k = rt.getKanji(s); 
            if (k == kanjiRad) {
                s.remove();
                found = true;
            }
        });
        return found;
    },
    "radLookUp" : function() {
        const inTheBox = document.querySelectorAll("#selected > div");
        const rads = [];
        rt.mradresult.innerHTML = "";
        inTheBox.forEach((s) => {
            const kRad = rt.getKanji(s);
            if (kRad) { rads.push(kRad); }
        });
        if (rads.length) {
            const [first, ...others] = rads; 
            var ind1 = rt.radFile.indexOf(first);
            var results = []; // this one to keep the results unique
            var resultKanji = []; // this one so we can sort them by simpler ones first 
            while (ind1 > 0) {
                var line = rt.getLine(ind1);
                var othersMatch = true;
                others.forEach((o) => {
                    if (line.indexOf(o) < 0) { othersMatch = false; }
                });
                if (othersMatch && line.indexOf(':') > 0) {
                    var kanji = line.split(':')[0].trim();
                    if (!resultKanji.includes(kanji)) { 
                        resultKanji.push(kanji); 
                        results.push({ "kanji" : kanji, "radCount" : line.length });
                    }
                }
                ind1 = rt.radFile.indexOf(first, ind1 + 1);
            }
            if (results.length) { // sort the results by the number of constituent radicals (the length of the line it was found on)
                results.sort((x,y) => x.radCount - y.radCount)
                    .forEach((r) => {
                        rt.mradresult.innerText += r.kanji;
                }); 
            }
        }
    },
    getLine : function(index) {
        let iStart = index;
        let iEnd = index; 
        for (let i = index; i--; i > 0) { 
            if (rt.radFile[i] == '\n') 
            {
                iStart = i;
                break;
            }
        } 
        for (let i = index; i++; i < rt.radFile.length) {
            if (rt.radFile[i] == '\n') 
            { 
                iEnd = i;
                break;
            }
        }
        return rt.radFile.substring(iStart, iEnd).trim();
    }
}

window.onload = rt.loadIt;