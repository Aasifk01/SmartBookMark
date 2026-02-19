const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

let useMongo = false;
let localBookmarks = [];

mongoose.connect('mongodb://127.0.0.1:27017/smartbookmark')
    .then(() => {
        console.log('Connected to MongoDB');
        useMongo = true;
    })
    .catch(err => {
        console.log('Could not connect to MongoDB, using in-memory storage');
    });

const bookmarkSchema = new mongoose.Schema({
    title: String,
    url: String
});

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

app.get('/bookmarks', async (req, res) => {
    try {
        if (useMongo) {
            const bookmarks = await Bookmark.find();
            res.json(bookmarks);
        } else {
            res.json(localBookmarks);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/bookmarks', async (req, res) => {
    try {
        const { title, url } = req.body;
        if (useMongo) {
            const newBookmark = new Bookmark({ title, url });
            await newBookmark.save();
            res.status(201).json(newBookmark);
        } else {
            const newBookmark = { _id: Date.now().toString(), title, url };
            localBookmarks.push(newBookmark);
            res.status(201).json(newBookmark);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/bookmarks/:id', async (req, res) => {
    try {
        const { title, url } = req.body;
        if (useMongo) {
            const updatedBookmark = await Bookmark.findByIdAndUpdate(req.params.id, { title, url }, { new: true });
            res.json(updatedBookmark);
        } else {
            const index = localBookmarks.findIndex(b => b._id === req.params.id);
            if (index !== -1) {
                localBookmarks[index] = { ...localBookmarks[index], title, url };
                res.json(localBookmarks[index]);
            } else {
                res.status(404).json({ error: 'Bookmark not found' });
            }
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/bookmarks/:id', async (req, res) => {
    try {
        if (useMongo) {
            await Bookmark.findByIdAndDelete(req.params.id);
            res.json({ message: 'Bookmark deleted' });
        } else {
            localBookmarks = localBookmarks.filter(b => b._id !== req.params.id);
            res.json({ message: 'Bookmark deleted' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
