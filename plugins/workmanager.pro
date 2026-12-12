# Room loads the WorkManager database by class name and calls its no-argument
# constructor reflectively during Android startup, before React Native loads.
-keep class androidx.work.impl.WorkDatabase
-keep class androidx.work.impl.WorkDatabase_Impl {
    public <init>();
}
