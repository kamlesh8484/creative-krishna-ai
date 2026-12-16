const { entrypoints } = require("uxp");

const descriptions = {
  "AI Mask": "Masking workflow concept. Automated subject detection and mask tracking are not implemented in this build.",
  "Color Studio": "Color workflow concept. No Lumetri or clip color changes are applied yet.",
  "LUT Studio": "LUT browser concept. Import, preview, and apply operations are not implemented yet.",
  "Sequence Studio": "Sequence inspection concept. Sequence creation and modification are not enabled yet.",
  "Matte Studio": "Matte and compositing workflow concept. No matte is generated or applied yet.",
  "Effects Studio": "Effects workflow concept. Effect insertion and parameter changes are not enabled yet.",
  "Audio Studio": "Audio workflow concept. Analysis and processing are not implemented yet.",
  "Export Studio": "Export workflow concept. Export presets and queue operations are not implemented yet."
};

function mountInterface() {
  const buttons = document.querySelectorAll(".tool");
  const title = document.getElementById("tool-title");
  const description = document.getElementById("tool-description");
  const status = document.getElementById("tool-status");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const tool = button.dataset.tool;
      buttons.forEach((item) => item.classList.toggle("selected", item === button));
      title.textContent = tool;
      description.textContent = descriptions[tool];
      status.textContent = "NOT YET IMPLEMENTED";
    });
  });
}

entrypoints.setup({
  plugin: {
    create() {
      console.log("Creative Krishna AI – Pro Studio loaded");
    }
  },
  panels: {
    proStudioPanel: {
      create() {
        mountInterface();
      },
      show() {
        console.log("Creative Krishna AI panel shown");
      }
    }
  },
  commands: {
    aboutStudio() {
      console.log("Creative Krishna AI – Pro Studio 0.1.0. Editing tools are currently prototype UI.");
    }
  }
});