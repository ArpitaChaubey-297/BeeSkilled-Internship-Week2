const express = require("express");
const Note = require("../models/Note");
const authMiddleware =
  require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {

    const { title, content } = req.body;

    const note = await Note.create({
      title,
      content,
      user: req.user.id
    });

    res.status(201).json(note);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});
router.get(
    "/",
    authMiddleware,
    async(req,res)=>{
        try{
            const notes=await Note.find({
                user:req.user.id
            });
            res.json(notes);
        }
        catch(error){
            res.status(500).json({
                message:error.message
            });
        }
    }
);
router.put(
  "/:id",
  authMiddleware,
  async (req, res) => {
    try {

      const note = await Note.findById(req.params.id);

      if (!note) {
        return res.status(404).json({
          message: "Note not found"
        });
      }

      if (note.user.toString() !== req.user.id) {
        return res.status(403).json({
          message: "Unauthorized"
        });
      }

      const updatedNote =
        await Note.findByIdAndUpdate(
          req.params.id,
          req.body,
          { new: true }
        );

      res.json(updatedNote);

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }
  }
);
router.delete(
  "/:id",
  authMiddleware,
  async (req, res) => {
    try {

      const note = await Note.findById(req.params.id);

      if (!note) {
        return res.status(404).json({
          message: "Note not found"
        });
      }

      if (note.user.toString() !== req.user.id) {
        return res.status(403).json({
          message: "Unauthorized"
        });
      }

      await Note.findByIdAndDelete(
        req.params.id
      );

      res.json({
        message: "Note Deleted Successfully"
      });

    } catch (error) {

      res.status(500).json({
        message: error.message
      });

    }
  }
);
module.exports = router;