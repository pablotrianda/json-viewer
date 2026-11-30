export const EXAMPLE_JSON = `{
  "project": "JSON Viewer",
  "domain": "json.ptrianda.com",
  "version": "1.0.0",
  "local": true,
  "tags": ["json", "viewer", "catppuccin"],
  "maintainer": {
    "name": "Pablo",
    "location": "Cipolletti, AR",
    "contact": null
  },
  "users": [
    {
      "id": 1,
      "name": "Ana Pérez",
      "age": 34,
      "active": true,
      "roles": ["admin", "editor"],
      "address": {
        "city": "Cipolletti",
        "country": "AR"
      },
      "notes": ""
    },
    {
      "id": 2,
      "name": "Bruno Díaz",
      "age": 28,
      "active": false,
      "roles": ["viewer"],
      "address": {
        "city": "Neuquén",
        "country": "AR"
      },
      "notes": null
    }
  ],
  "settings": {
    "theme": "mocha",
    "indent": 2,
    "features": {
      "treeView": true,
      "copyValues": true,
      "latte": false
    }
  }
}`
