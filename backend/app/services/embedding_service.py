import logging
import hashlib
import math
from typing import List, Optional
import numpy as np

from backend.app.config import settings

logger = logging.getLogger(__name__)


def _generate_fallback_embedding(text: str, dimension: int = 384) -> List[float]:
    """Deterministic token/ngram hash projection for zero-dependency local embeddings."""
    if not text:
        return [0.0] * dimension
    vec = [0.0] * dimension
    words = text.lower().split()
    for word in words:
        h = int(hashlib.sha256(word.encode("utf-8")).hexdigest(), 16)
        for i in range(4):
            idx = (h >> (i * 12)) % dimension
            sign = 1.0 if ((h >> (i * 12 + 8)) & 1) else -1.0
            vec[idx] += sign * (1.0 / math.sqrt(len(words)))
        for n in range(3, min(6, len(word) + 1)):
            for j in range(len(word) - n + 1):
                gram = word[j:j+n]
                gh = int(hashlib.md5(gram.encode("utf-8")).hexdigest(), 16)
                idx = gh % dimension
                sign = 1.0 if (gh & 1) else -1.0
                vec[idx] += sign * 0.5
    norm = math.sqrt(sum(x * x for x in vec))
    if norm > 0:
        return [round(x / norm, 6) for x in vec]
    vec[0] = 1.0
    return vec


class EmbeddingService:
    """
    Embedding service supporting local SentenceTransformers models
    with configurable model name and deterministic fallback.
    """

    def __init__(self, model_name: Optional[str] = None):
        self.model_name = model_name or settings.EMBEDDING_MODEL
        self._model = None
        self._model_failed = False
        self._dimension = settings.EMBEDDING_DIMENSION

    @property
    def model(self):
        if self._model is None and not self._model_failed:
            try:
                from sentence_transformers import SentenceTransformer
                logger.info(f"Loading SentenceTransformer embedding model: {self.model_name}")
                self._model = SentenceTransformer(self.model_name)
            except Exception as e:
                logger.warning(f"SentenceTransformer model '{self.model_name}' unavailable ({e}). Using deterministic embedding fallback.")
                self._model_failed = True
        return self._model

    def normalize_input(self, text: str) -> str:
        """Sanitize and normalize text input prior to embedding."""
        if not text:
            return ""
        cleaned = " ".join(text.strip().split())
        return cleaned

    def generate_embedding(self, text: str) -> List[float]:
        """
        Generate a normalized 384-dimensional dense vector for a single string.
        """
        cleaned = self.normalize_input(text)
        if not cleaned:
            return [0.0] * self._dimension

        if self.model is not None:
            try:
                vector = self.model.encode(cleaned, normalize_embeddings=True)
                if isinstance(vector, np.ndarray):
                    return vector.tolist()
                return list(vector)
            except Exception as e:
                logger.warning(f"Model encode failed ({e}), falling back to deterministic embedding.")

        return _generate_fallback_embedding(cleaned, self._dimension)

    def batch_generate_embeddings(self, texts: List[str], batch_size: int = 32) -> List[List[float]]:
        """
        Generate normalized vector embeddings for a list of input texts.
        """
        cleaned_texts = [self.normalize_input(t) for t in texts]
        non_empty_indices = [i for i, t in enumerate(cleaned_texts) if len(t) > 0]

        results: List[List[float]] = [[0.0] * self._dimension for _ in texts]
        if not non_empty_indices:
            return results

        texts_to_encode = [cleaned_texts[i] for i in non_empty_indices]

        if self.model is not None:
            try:
                vectors = self.model.encode(
                    texts_to_encode,
                    batch_size=batch_size,
                    show_progress_bar=False,
                    normalize_embeddings=True
                )
                for idx, vec in zip(non_empty_indices, vectors):
                    if isinstance(vec, np.ndarray):
                        results[idx] = vec.tolist()
                    else:
                        results[idx] = list(vec)
                return results
            except Exception as e:
                logger.warning(f"Batch encode failed ({e}), using fallback.")

        for idx in non_empty_indices:
            results[idx] = _generate_fallback_embedding(cleaned_texts[idx], self._dimension)
        return results


embedding_service = EmbeddingService()
