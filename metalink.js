class Metalink {
    #url(arr, arg) {
        if (typeof arg === 'object') {
            let location = arg.location;
            let url = arg.url;
            
            if (url === undefined) {
                return;
            }

            if (location) {
                arr.push('        <url location="' + location + '">' + url + '</url>');
            } else {
                arr.push('        <url>' + url + '</url>');
            }
        } else if (typeof arg === 'string') {
            arr.push('        <url>' + arg + '</url>');
        }
    }

    #meta(arr, arg) {
        let type = arg.type;
        let url = arg.url;
        
        if (type !== undefined && url !== undefined) {
            arr.push('        <metaurl metatype="' + type + '">' + url + '</metaurl>');
        }
    }

    #hash(arr, arg) {
        let type = arg.type;
        let hash = arg.hash;

        if (type !== undefined && hash !== undefined) {
            arr.push('        <hash type="' + type + '">' + hash + '</hash>');
        }
    }

    #atom(args) {
        let result = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<metalink version="4.0" xmlns="urn:ietf:params:xml:ns:metalink">'
        ];

        for (let i = 0, l = args.length; i < l; i++) {
            let arg = args[i];
            let name = arg.name;
            let size = arg.size;
            let version = arg.version;
            let language = arg.language;
            let url = arg.url;
            let hash = arg.hash;
            let metaurl = arg.metaurl;

            if (url === undefined) {
                throw new Error('parameter ' + i + ' is missing "url" property');
            }

            if (name) {
                result.push('    <file name="' + name + '">');
            } else {
                result.push('    <file>');
            }
            
            if (Number.isInteger(size) && size > 0) {
                result.push('        <size>' + size + '</size>');
            }

            if (/^(\d+\.)*\d+-?(\w+)?$/.test(version)) {
                result.push('        <version>' + version + '</version>');
            }

            if (language) {
                result.push('        <language>' + language + '</language>');
            }

            if (Array.isArray(url)) {
                for (let u = 0, v = url.length; u < v; u++) {
                    this.#url(result, url[u]);
                }
            } else {
                this.#url(result, url);
            }

            if (metaurl) {
                if (Array.isArray(metaurl)) {
                    for (let m = 0, n = metaurl.length; m < n; m++) {
                        this.#meta(result, metaurl[m]);
                    }
                } else {
                    this.#meta(result, metaurl);
                }
            }

            if (hash) {
                if (Array.isArray(hash)) {
                    for (let a = 0, b = hash.length; a < b; a++) {
                        this.#hash(result, hash[a]);
                    }
                } else {
                    this.#hash(result, hash);
                }
            }

            result.push('    </file>');
        };

        result.push('</metalink>');

        return result;
    }

    constructor(...args) {
        let result = this.#atom(args);
        let string = result.join('\n');
        let encoder = new TextEncoder();

        this.text = string;
        this.arrayBuffer = encoder.encode(result);
        this.dataURL = 'data:text/plain;base64,' + btoa(unescape(encodeURIComponent(string)));
        this.blob = new Blob([string], {type: 'application/metalink+xml; charset=utf-8'});
    }

    save(filename) {
        if (filename === undefined || filename === null) {
            let date = new Date();
            let year = date.getFullYear();
            let month = String(date.getMonth() + 1).padStart(2, '0');
            let day = String(date.getDate()).padStart(2, '0');
            let hours = String(date.getHours()).padStart(2, '0');
            let minutes = String(date.getMinutes()).padStart(2, '0');
            let seconds = String(date.getSeconds()).padStart(2, '0');
            filename = 'metalink_' + year + month + day + '_' + hours + minutes + seconds;
        } else {
            filename = filename.trim();
        }

        let uri = URL.createObjectURL(this.blob);
        let a = document.createElement('a');
        a.href = uri;
        a.download = filename + '.meta4';
        a.click();
        URL.revokeObjectURL(uri);
    }
}
