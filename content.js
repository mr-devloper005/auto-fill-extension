// // content.js (updated Pinterest handler)

// function setReactInputValue(el, value) {
//   if (!el) return false;
//   try {
//     const last = el.value;
//     el.focus && el.focus();
//     el.value = value;
//     // React tracker hack (if present)
//     try {
//       const tracker = el._valueTracker;
//       if (tracker) tracker.setValue(last);
//     } catch(e) {}
//     el.dispatchEvent(new Event('input', { bubbles: true }));
//     el.dispatchEvent(new Event('change', { bubbles: true }));
//     return true;
//   } catch (e) {
//     console.warn("setReactInputValue error", e);
//     return false;
//   }
// }

// // Insert text into Draft.js editor area using selection+execCommand fallback
// function setDraftEditorText(text) {
//   if (!text) return false;
//   // find the Draft editor content container
//   const content = document.querySelector('.public-DraftEditor-content[contenteditable="true"], [aria-label="Add a detailed description"] .public-DraftEditor-content, .public-DraftEditor-content');
//   if (!content) {
//     // fallback: try contenteditable region with role combobox
//     const cb = document.querySelector('[role="combobox"][aria-label*="description"], [aria-label="Add a detailed description"]');
//     if (!cb) return false;
//     cb.focus();
//     document.execCommand('insertText', false, text);
//     cb.dispatchEvent(new Event('input', { bubbles: true }));
//     return true;
//   }

//   // focus then replace content via selection
//   content.focus();
//   const selection = window.getSelection();
//   selection.removeAllRanges();
//   const range = document.createRange();
//   range.selectNodeContents(content);
//   range.collapse(true);
//   selection.addRange(range);
//   // Use execCommand insertText (widely supported)
//   document.execCommand('insertText', false, text);
//   // Dispatch events on nearest combobox/role container if present
//   const combobox = content.closest('[role="combobox"]') || content;
//   combobox && combobox.dispatchEvent(new Event('input', { bubbles: true }));
//   combobox && combobox.dispatchEvent(new Event('change', { bubbles: true }));
//   return true;
// }

// function fillPinterest(data) {
//   console.log("RowFiller: fillPinterest()", data);

//   // Title -> input id "storyboard-selector-title"
//   const titleEl = document.querySelector('#storyboard-selector-title') || document.querySelector('[data-test-id="storyboard-title-field-container"] input, input[placeholder*="Add a title"]');
//   if (titleEl) {
//     const ok = setReactInputValue(titleEl, data.title || "");
//     console.log("Set title ->", ok, titleEl, data.title);
//   } else {
//     console.warn("Title element not found");
//   }

//   // Description -> Draft.js contenteditable
//   const descText = data.description || "";
//   if (descText) {
//     const ok = setDraftEditorText(descText);
//     console.log("Set description ->", ok);
//   } else console.log("No description to set");

//   // Link -> #WebsiteField
//   const linkEl = document.querySelector('#WebsiteField') || document.querySelector('input[placeholder*="Add a destination link"], input[aria-label*="Destination"]');
//   if (linkEl) {
//     const ok = setReactInputValue(linkEl, data.link || "");
//     console.log("Set link ->", ok, linkEl, data.link);
//   } else console.warn("Link element not found");

//   // Tags -> input id combobox-storyboard-interest-tags or #combobox-storyboard-interest-tags
//   const tagInput = document.querySelector('#combobox-storyboard-interest-tags') || document.querySelector('[id*="interest-tags"], input[placeholder*="tag"], input[aria-label*="tag"]');
//   if (tagInput && (data.tags || "").trim()) {
//     // put the whole tag string; Pinterest may expect pressing Enter to add multiple tags
//     tagInput.focus();
//     setReactInputValue(tagInput, data.tags || "");
//     // try to simulate Enter to push suggestion (may or may not be needed)
//     try {
//       const ev = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true });
//       tagInput.dispatchEvent(ev);
//     } catch(e) {}
//     console.log("Set tags ->", data.tags);
//   } else {
//     console.log("Tag input not found or no tags provided");
//   }

//   // Scroll into view for file input (user must upload image manually)
//   const fileInput = document.querySelector('input[type="file"]');
//   if (fileInput) {
//     try { fileInput.scrollIntoView({behavior: "smooth", block: "center"}); } catch(e){}
//   }

//   // final toast
//   showToast("Row applied. Check fields & upload image manually if needed.");
// }

// function showToast(msg) {
//   const id = 'rowfiller_toast';
//   const prev = document.getElementById(id);
//   if (prev) prev.remove();
//   const d = document.createElement('div');
//   d.id = id;
//   d.textContent = msg;
//   Object.assign(d.style, {
//     position:'fixed', right:'12px', bottom:'12px', background:'#222', color:'#fff', padding:'8px 12px',
//     borderRadius:'6px', zIndex:2147483647,fontSize:'13px'
//   });
//   document.body.appendChild(d);
//   setTimeout(()=>d.remove(), 3000);
// }

// // Message listener
// // chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
// //   if (!msg) return;
// //   if (msg.action === 'applyRow' && msg.data) {
// //     try {
// //       if (window.location.hostname.includes('pinterest.com')) {
// //         fillPinterest(msg.data);
// //         sendResponse({ status: 'Pinterest autofill attempted ✅' });
// //       } else {
// //         // fallback generic behaviour for other sites:
// //         sendResponse({ status: 'This handler is tailored for Pinterest; no action taken.' });
// //       }
// //     } catch (e) {
// //       console.error("RowFiller error:", e);
// //       sendResponse({ status: 'Error applying row (see console).' });
// //     }
// //   }
// // });

// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   if (msg.action === "applyRow") {
//     console.log("Trying to autofill Pinterest form:", msg.data);

//     // Title
//     let titleInput = document.querySelector('textarea[placeholder="Add a title"]');
//     if (titleInput) {
//       titleInput.focus();
//       titleInput.value = msg.data.title;
//       titleInput.dispatchEvent(new Event("input", { bubbles: true }));
//     }

//     // ✅ Description
//     let descInput = document.querySelector('textarea[placeholder="Tell everyone what your Pin is about"]');
//     if (descInput) {
//       descInput.focus();
//       descInput.value = msg.data.description;
//       descInput.dispatchEvent(new Event("input", { bubbles: true }));
//     }

//     // Link
//     let linkInput = document.querySelector('input[data-test-id="website-link-field"]');
//     if (linkInput) {
//       linkInput.focus();
//       linkInput.value = msg.data.link;
//       linkInput.dispatchEvent(new Event("input", { bubbles: true }));
//     }

//     sendResponse({ status: "Pinterest autofill attempted" });
//   }
// });

// ===== Helpers =====

// For React-controlled inputs
function setReactInputValue(el, value) {
  if (!el) return false;
  const last = el.value;
  el.focus();
  el.value = value;
  const tracker = el._valueTracker;
  if (tracker) tracker.setValue(last);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

function setDraftEditorText(text) {
  if (!text) return false;
  const content = document.querySelector(".public-DraftEditor-content");
  if (!content) {
    console.warn("❌ Draft.js editor not found");
    return false;
  }

  content.focus();
  document.execCommand("selectAll", false, null);
  document.execCommand("delete", false, null);
  document.execCommand("insertText", false, text);

  // Events for backend
  content.dispatchEvent(new Event("input", { bubbles: true }));
  content.dispatchEvent(new Event("blur", { bubbles: true }));

  // 🔄 Force UI redraw
  content.dispatchEvent(
    new KeyboardEvent("keydown", { key: "a", bubbles: true })
  );
  content.dispatchEvent(
    new KeyboardEvent("keyup", { key: "a", bubbles: true })
  );
  content.dispatchEvent(new Event("input", { bubbles: true }));

  console.log("✅ Draft.js description set + UI refresh forced");
  return true;
}

// Retry utility
function tryUntilSuccess(fn, maxAttempts = 20, delay = 500) {
  let attempts = 0;
  const interval = setInterval(() => {
    attempts++;
    const ok = fn();
    if (ok) {
      clearInterval(interval);
    } else if (attempts >= maxAttempts) {
      clearInterval(interval);
      console.warn("❌ Max attempts reached, element not found");
    }
  }, delay);
}

// ===== Main Autofill =====
function fillPinterest(data) {
  console.log("RowFiller: fillPinterest()", data);

  // Title
  tryUntilSuccess(() => {
    const titleEl =
      document.querySelector("#storyboard-selector-title") ||
      document.querySelector(
        '[data-test-id="storyboard-title-field-container"] input'
      ) ||
      document.querySelector('input[placeholder*="Add a title"]');
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ Title set");
      return true;
    }
    return false;
  });

  // Description
  if (data.description) {
    tryUntilSuccess(() => {
      const ok = setDraftEditorText(data.description);
      if (ok) console.log("✅ Description set");
      return ok;
    });
  }

  // Link
  tryUntilSuccess(() => {
    const linkEl =
      document.querySelector("#WebsiteField") ||
      document.querySelector('input[placeholder*="Add a destination link"]') ||
      document.querySelector('input[aria-label*="Destination"]');
    if (linkEl) {
      setReactInputValue(linkEl, data.link || "");
      console.log("✅ Link set");
      return true;
    }
    return false;
  });

  // Tags
  if (data.tags) {
    tryUntilSuccess(() => {
      const tagInput =
        document.querySelector("#combobox-storyboard-interest-tags") ||
        document.querySelector('[id*="interest-tags"]') ||
        document.querySelector('input[placeholder*="tag"]');
      if (tagInput) {
        setReactInputValue(tagInput, data.tags);
        tagInput.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
        );
        console.log("✅ Tags set");
        return true;
      }
      return false;
    });
  }

  // Scroll to image uploader
  tryUntilSuccess(() => {
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) {
      fileInput.scrollIntoView({ behavior: "smooth", block: "center" });
      console.log("📂 Scrolled to image uploader");
      return true;
    }
    return false;
  }, 5);
}

// ===== Website-specific fill functions =====

function fillPixabay(data) {
  console.log("RowFiller: fillPixabay()", data);

  // Pixabay upload form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[name="title"], input[placeholder*="title"], input[placeholder*="Title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ Pixabay title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[name="description"], textarea[placeholder*="description"], textarea[placeholder*="Description"]'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ Pixabay description set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const tagsEl = document.querySelector(
      'input[name="tags"], input[placeholder*="tag"], input[placeholder*="Tag"]'
    );
    if (tagsEl) {
      setReactInputValue(tagsEl, data.tags || "");
      console.log("✅ Pixabay tags set");
      return true;
    }
    return false;
  });
}

function fillCanva(data) {
  console.log("RowFiller: fillCanva()", data);

  // Canva design creation form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[placeholder*="title"], input[placeholder*="Title"], input[name="title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ Canva title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[placeholder*="description"], textarea[placeholder*="Description"], textarea[name="description"]'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ Canva description set");
      return true;
    }
    return false;
  });
}

function fillImgBB(data) {
  console.log("RowFiller: fillImgBB()", data);

  // ImgBB upload form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[name="title"], input[placeholder*="title"], input[placeholder*="Title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ ImgBB title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[name="description"], textarea[placeholder*="description"], textarea[placeholder*="Description"]'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ ImgBB description set");
      return true;
    }
    return false;
  });
}

function fillImgur(data) {
  console.log("RowFiller: fillImgur()", data);

  // Imgur upload form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[name="title"], input[placeholder*="title"], input[placeholder*="Title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ Imgur title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[name="description"], textarea[placeholder*="description"], textarea[placeholder*="Description"]'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ Imgur description set");
      return true;
    }
    return false;
  });
}

function fillDiigo(data) {
  console.log("RowFiller: fillDiigo()", data);

  // Diigo bookmark form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[name="title"], input[placeholder*="title"], input[placeholder*="Title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ Diigo title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[name="description"], textarea[placeholder*="description"], textarea[placeholder*="Description"]'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ Diigo description set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const tagsEl = document.querySelector(
      'input[name="tags"], input[placeholder*="tag"], input[placeholder*="Tag"]'
    );
    if (tagsEl) {
      setReactInputValue(tagsEl, data.tags || "");
      console.log("✅ Diigo tags set");
      return true;
    }
    return false;
  });
}

function fill500px(data) {
  console.log("RowFiller: fill500px()", data);

  // 500px upload form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[name="title"], input[placeholder*="title"], input[placeholder*="Title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ 500px title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[name="description"], textarea[placeholder*="description"], textarea[placeholder*="Description"]'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ 500px description set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const tagsEl = document.querySelector(
      'input[name="tags"], input[placeholder*="tag"], input[placeholder*="Tag"]'
    );
    if (tagsEl) {
      setReactInputValue(tagsEl, data.tags || "");
      console.log("✅ 500px tags set");
      return true;
    }
    return false;
  });
}

function fillTumblr(data) {
  console.log("RowFiller: fillTumblr()", data);

  // Tumblr post form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[name="title"], input[placeholder*="title"], input[placeholder*="Title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ Tumblr title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[name="description"], textarea[placeholder*="description"], textarea[placeholder*="Description"], .editor-content'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ Tumblr description set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const tagsEl = document.querySelector(
      'input[name="tags"], input[placeholder*="tag"], input[placeholder*="Tag"]'
    );
    if (tagsEl) {
      setReactInputValue(tagsEl, data.tags || "");
      console.log("✅ Tumblr tags set");
      return true;
    }
    return false;
  });
}

function fillGifyu(data) {
  console.log("RowFiller: fillGifyu()", data);

  // Gifyu upload form selectors
  tryUntilSuccess(() => {
    const titleEl = document.querySelector(
      'input[name="title"], input[placeholder*="title"], input[placeholder*="Title"]'
    );
    if (titleEl) {
      setReactInputValue(titleEl, data.title || "");
      console.log("✅ Gifyu title set");
      return true;
    }
    return false;
  });

  tryUntilSuccess(() => {
    const descEl = document.querySelector(
      'textarea[name="description"], textarea[placeholder*="description"], textarea[placeholder*="Description"]'
    );
    if (descEl) {
      setReactInputValue(descEl, data.description || "");
      console.log("✅ Gifyu description set");
      return true;
    }
    return false;
  });
}

// ===== Listener =====
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "applyRow" && msg.data) {
    const hostname = window.location.hostname;
    console.log("RowFiller: Applying data to", hostname);

    if (hostname.includes("pinterest.com")) {
      fillPinterest(msg.data);
      sendResponse({ status: "Pinterest autofill attempted ✅" });
    } else if (hostname.includes("pixabay.com")) {
      fillPixabay(msg.data);
      sendResponse({ status: "Pixabay autofill attempted ✅" });
    } else if (hostname.includes("canva.com")) {
      fillCanva(msg.data);
      sendResponse({ status: "Canva autofill attempted ✅" });
    } else if (hostname.includes("imgbb.com")) {
      fillImgBB(msg.data);
      sendResponse({ status: "ImgBB autofill attempted ✅" });
    } else if (hostname.includes("imgur.com")) {
      fillImgur(msg.data);
      sendResponse({ status: "Imgur autofill attempted ✅" });
    } else if (hostname.includes("diigo.com")) {
      fillDiigo(msg.data);
      sendResponse({ status: "Diigo autofill attempted ✅" });
    } else if (hostname.includes("500px.com")) {
      fill500px(msg.data);
      sendResponse({ status: "500px autofill attempted ✅" });
    } else if (hostname.includes("tumblr.com")) {
      fillTumblr(msg.data);
      sendResponse({ status: "Tumblr autofill attempted ✅" });
    } else if (hostname.includes("gifyu.com")) {
      fillGifyu(msg.data);
      sendResponse({ status: "Gifyu autofill attempted ✅" });
    } else {
      sendResponse({ status: "Website not supported yet" });
    }
  }
});
