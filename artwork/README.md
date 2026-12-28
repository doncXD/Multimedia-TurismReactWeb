# Girona Cathedral

Open Girona.blend in Blender 4.5 LTS. Select the camera view with Numpad 0. Space plays frames 1–451 at 30 fps. The eleven meshes are named in the Outliner.

For edits to the geometry, use File > Export > glTF 2.0, select GLB and leave Y Up enabled. Exclude lights, cameras and animation. Save to public/models/girona.glb in the project. The viewer reads the camera separately from public/models/climb.json.

cathedral.py is the procedural source. Copy cathedral.py and bond.png together to a separate directory and run the script with Blender in background mode using blender -b --factory-startup -P cathedral.py. It recreates Girona.blend beside the script and writes both browser files into a models subfolder. Running the script in this folder overwrites Girona.blend, so save manual edits separately. For changes to the climb, edit the keys list and copy the regenerated climb.json to public/models.

Run npm run dev from the project root and visit /#cathedral. The Three.js viewer needs WebGL 2. The photo and GLB download are available if the browser cannot initialize 3D.

The exterior is an interpretation based on the 13 supplied aerial views (IMG_9982 through IMG_9994). The footprint, dome, buttresses, east chapels, cloister and bell tower were modeled by eye. The cutaway base and ornaments are simplified. No aerial imagery is embedded in the site. The original model and its web files are retained in original/.

