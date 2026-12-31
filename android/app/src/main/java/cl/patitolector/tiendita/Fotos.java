package cl.patitolector.tiendita;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Presta la tarjeta recién hecha a la app con que se comparte. Solo lectura, y solo esa imagen. */
public class Fotos extends ContentProvider {
    static final String NOMBRE = "mi-tiendita-patito.jpg";
    static final Uri DIRECCION = Uri.parse("content://cl.patitolector.tiendita.fotos/" + NOMBRE);

    static File archivo(Context c) { return new File(c.getCacheDir(), NOMBRE); }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return "image/jpeg"; }

    @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
        if (!DIRECCION.equals(u) || !"r".equals(modo)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(archivo(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[] {NOMBRE, archivo(getContext()).length()});
        return c;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
